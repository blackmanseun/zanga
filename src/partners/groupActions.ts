'use server'

import { randomBytes } from 'node:crypto'
import { getPayload } from 'payload'
import config from '@payload-config'
import { headers as nextHeaders } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { uploadPartnerLogo } from '@/lib/cloudinaryAvatar'

export type Coach = {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  country: string
  status: string
}

export type CoachResult = { ok: true; coach: Coach } | { ok: false; error: string }
export type ActionResult = { ok: true } | { ok: false; error: string }
export type StatusResult = { ok: true; status: string } | { ok: false; error: string }
export type LogoResult = { ok: true; url: string } | { ok: false; error: string }

const GENERIC_ERROR = 'Something went wrong. Please try again in a moment.'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MAX_LOGO_BYTES = 5 * 1024 * 1024 // 5MB

const text = (fd: FormData, name: string) => {
  const v = fd.get(name)
  return typeof v === 'string' ? v.trim() : ''
}

const relId = (rel: unknown): string | undefined => {
  if (!rel) return undefined
  if (typeof rel === 'string') return rel
  if (typeof rel === 'object' && 'id' in (rel as Record<string, unknown>)) {
    return String((rel as { id?: unknown }).id ?? '') || undefined
  }
  return undefined
}

const toCoach = (d: Record<string, unknown>): Coach => ({
  id: String(d.id),
  firstName: (d.firstName as string) ?? '',
  lastName: (d.lastName as string) ?? '',
  email: (d.email as string) ?? '',
  phone: (d.phone as string) ?? '',
  country: (d.country as string) ?? '',
  status: (d.status as string) ?? 'pending',
})

/**
 * Resolve the signed-in caller and confirm they are an APPROVED organization
 * (group) account. Every group action gates on this — an individual, a pending
 * group, or an admin cannot manage coaches here.
 */
async function getGroup() {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await nextHeaders() })
  if (!user || user.collection !== 'partners') return null
  const p = user as { id: string; accountType?: string; status?: string }
  if (p.accountType !== 'group' || p.status !== 'approved') return null
  return { payload, groupId: String(p.id) }
}

/** Load a coach and confirm it belongs to this group (never trust a raw id). */
async function ownedCoach(
  payload: Awaited<ReturnType<typeof getPayload>>,
  groupId: string,
  id: string,
) {
  if (!id) return null
  try {
    const doc = (await payload.findByID({
      collection: 'partners',
      id,
      depth: 0,
      overrideAccess: true,
    })) as unknown as Record<string, unknown>
    if (!doc || relId(doc.group) !== groupId) return null
    return doc
  } catch {
    return null
  }
}

/**
 * Invite a coach under this organization. Creates an Individual partner mapped to
 * the group, pending Zanga approval (source 'group'). No password is set by the
 * group — the coach sets their own via the activation link once Zanga approves.
 */
export async function inviteCoach(formData: FormData): Promise<CoachResult> {
  const ctx = await getGroup()
  if (!ctx) return { ok: false, error: 'Please sign in with an approved organization account.' }
  const { payload, groupId } = ctx

  const firstName = text(formData, 'firstName')
  const lastName = text(formData, 'lastName')
  const email = text(formData, 'email').toLowerCase()
  const phone = text(formData, 'phone')
  const country = text(formData, 'country')

  if (!firstName || !lastName || !email) {
    return { ok: false, error: 'Please provide the coach’s first name, last name and email.' }
  }
  if (!EMAIL_RE.test(email)) {
    return { ok: false, error: 'Please enter a valid email address.' }
  }

  try {
    const existing = await payload.find({
      collection: 'partners',
      where: { email: { equals: email } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    if (existing.totalDocs > 0) {
      return { ok: false, error: 'An account with this email already exists.' }
    }

    const doc = await payload.create({
      collection: 'partners',
      overrideAccess: true,
      data: {
        firstName,
        lastName,
        email,
        phone: phone || undefined,
        country: country || undefined,
        accountType: 'individual',
        group: groupId,
        password: randomBytes(32).toString('hex'),
        status: 'pending',
        source: 'group',
      },
    })

    revalidatePath('/partners/account')
    return { ok: true, coach: toCoach(doc as unknown as Record<string, unknown>) }
  } catch (error) {
    const message = error instanceof Error ? error.message : ''
    if (/duplicate|unique|already/i.test(message)) {
      return { ok: false, error: 'An account with this email already exists.' }
    }
    console.error('inviteCoach failed', error)
    return { ok: false, error: GENERIC_ERROR }
  }
}

/** Edit a coach's profile details (name, phone). Email and status are not editable here. */
export async function updateCoach(formData: FormData): Promise<ActionResult> {
  const ctx = await getGroup()
  if (!ctx) return { ok: false, error: 'Please sign in with an approved organization account.' }
  const { payload, groupId } = ctx

  const id = text(formData, 'id')
  const firstName = text(formData, 'firstName')
  const lastName = text(formData, 'lastName')
  const phone = text(formData, 'phone')
  const country = text(formData, 'country')

  if (!firstName || !lastName) {
    return { ok: false, error: 'First and last name are required.' }
  }

  const coach = await ownedCoach(payload, groupId, id)
  if (!coach) return { ok: false, error: 'That coach was not found under your organization.' }

  try {
    await payload.update({
      collection: 'partners',
      id,
      overrideAccess: true,
      data: { firstName, lastName, phone, country },
    })
    revalidatePath('/partners/account')
    return { ok: true }
  } catch (error) {
    console.error('updateCoach failed', error)
    return { ok: false, error: GENERIC_ERROR }
  }
}

/**
 * Disable (suspend) or re-enable (approve) a coach. A group may only suspend an
 * already-approved coach, and only re-approve a suspended one — so a pending
 * coach can never be approved here, keeping Zanga as the sole approver.
 */
export async function setCoachDisabled(id: string, disabled: boolean): Promise<StatusResult> {
  const ctx = await getGroup()
  if (!ctx) return { ok: false, error: 'Please sign in with an approved organization account.' }
  const { payload, groupId } = ctx

  const coach = await ownedCoach(payload, groupId, id)
  if (!coach) return { ok: false, error: 'That coach was not found under your organization.' }

  const current = coach.status as string
  if (disabled && current !== 'approved') {
    return { ok: false, error: 'Only an active coach can be disabled.' }
  }
  if (!disabled && current !== 'suspended') {
    return { ok: false, error: 'This coach is awaiting Zanga approval and can’t be enabled here.' }
  }
  const next = disabled ? 'suspended' : 'approved'

  try {
    await payload.update({
      collection: 'partners',
      id,
      overrideAccess: true,
      data: { status: next },
    })
    revalidatePath('/partners/account')
    return { ok: true, status: next }
  } catch (error) {
    console.error('setCoachDisabled failed', error)
    return { ok: false, error: GENERIC_ERROR }
  }
}

/** Upload or replace the organization's logo. */
export async function updateGroupLogo(formData: FormData): Promise<LogoResult> {
  const ctx = await getGroup()
  if (!ctx) return { ok: false, error: 'Please sign in with an approved organization account.' }
  const { payload, groupId } = ctx

  const file = formData.get('logo')
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: 'Please choose an image to upload.' }
  }
  if (!file.type.startsWith('image/')) {
    return { ok: false, error: 'Please upload an image file.' }
  }
  if (file.size > MAX_LOGO_BYTES) {
    return { ok: false, error: 'Image must be 5MB or smaller.' }
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer())
    const url = await uploadPartnerLogo(groupId, buffer)
    if (!url) return { ok: false, error: 'We couldn’t upload your logo just now. Please try again.' }

    await payload.update({
      collection: 'partners',
      id: groupId,
      overrideAccess: true,
      data: { logoUrl: url },
    })
    revalidatePath('/partners/account')
    return { ok: true, url }
  } catch (error) {
    console.error('updateGroupLogo failed', error)
    return { ok: false, error: GENERIC_ERROR }
  }
}
