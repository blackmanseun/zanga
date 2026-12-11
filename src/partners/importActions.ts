'use server'

import { randomBytes } from 'node:crypto'
import { getPayload, type Payload } from 'payload'
import { headers as nextHeaders } from 'next/headers'
import config from '@payload-config'
import { parseCsv } from '@/lib/csv'
import { sendActivationEmail } from '@/email/partnerEmails'
import { partnerUrl } from '@/lib/siteUrl'

/**
 * Server actions behind the "Bulk import" admin view: create an organization
 * (group) account, then import its coaches from a CSV. Both are created
 * already-approved and emailed a one-time activation link to set their password
 * (status 'approved' on create does NOT fire the Partners afterChange hook —
 * that only runs on a pending→approved update — so the email is sent here, the
 * same way importPartners.ts does it).
 *
 * Every action re-checks that the caller is a signed-in admin before writing.
 */

const ACTIVATION_EXPIRATION_MS = 7 * 24 * 60 * 60 * 1000 // 7 days

export type OrgInput = {
  organisationName: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  address?: string
  city?: string
  country?: string
}

export type CreateOrgResult =
  | { ok: true; id: string; email: string; existed: boolean }
  | { ok: false; error: string }

export type CoachRowResult = {
  email: string
  name: string
  outcome: 'created' | 'skipped' | 'failed'
  message?: string
}

export type ImportCoachesResult =
  | { ok: true; created: number; skipped: number; failed: number; rows: CoachRowResult[] }
  | { ok: false; error: string }

async function getAdminPayload(): Promise<Payload | null> {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await nextHeaders() })
  if (!user || user.collection !== 'users' || (user as { role?: string }).role !== 'admin') {
    return null
  }
  return payload
}

/** Issue an activation token and email the one-time set-password link. */
async function sendPartnerActivation(
  payload: Payload,
  p: { email: string; firstName?: string; organisationName?: string },
): Promise<void> {
  const token = await payload.forgotPassword({
    collection: 'partners',
    data: { email: p.email },
    disableEmail: true,
    expiration: ACTIVATION_EXPIRATION_MS,
  })
  const result = await sendActivationEmail({
    to: p.email,
    firstName: p.firstName,
    link: partnerUrl(`/partners/activate/${token}`),
    organisationName: p.organisationName,
  })
  if (!result.ok) {
    console.log(`Activation link (email not sent) for ${p.email}: ${partnerUrl(`/partners/activate/${token}`)}`)
  }
}

/**
 * Create one organization (group) account, approved, and email its contact an
 * activation link. If the email already belongs to a group, it is returned as-is
 * (so coaches can still be added to it); an individual with that email is a
 * conflict.
 */
export async function createOrganization(input: OrgInput): Promise<CreateOrgResult> {
  const payload = await getAdminPayload()
  if (!payload) return { ok: false, error: 'You must be signed in as an admin to do that.' }

  const organisationName = input.organisationName?.trim()
  const firstName = input.firstName?.trim()
  const lastName = input.lastName?.trim()
  const email = input.email?.trim().toLowerCase()

  if (!organisationName) return { ok: false, error: 'Organisation name is required.' }
  if (!firstName || !lastName) return { ok: false, error: 'Contact first and last name are required.' }
  if (!email || !email.includes('@')) return { ok: false, error: 'A valid contact email is required.' }

  try {
    const existing = await payload.find({
      collection: 'partners',
      where: { email: { equals: email } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    if (existing.docs.length) {
      const ex = existing.docs[0] as { id: string; accountType?: string }
      if (ex.accountType === 'group') {
        return { ok: true, id: String(ex.id), email, existed: true }
      }
      return { ok: false, error: `${email} already exists as an individual account.` }
    }

    const created = await payload.create({
      collection: 'partners',
      overrideAccess: true,
      data: {
        organisationName,
        firstName,
        lastName,
        email,
        phone: input.phone?.trim() || undefined,
        address: input.address?.trim() || undefined,
        city: input.city?.trim() || undefined,
        country: input.country?.trim() || undefined,
        accountType: 'group',
        password: randomBytes(32).toString('hex'),
        status: 'approved',
        source: 'migrated',
      },
    })

    await sendPartnerActivation(payload, { email, firstName, organisationName })
    return { ok: true, id: String(created.id), email, existed: false }
  } catch (error) {
    console.error('Failed to create organization', error)
    return { ok: false, error: 'Could not create the organization. Please check the details and try again.' }
  }
}

/**
 * Import coaches for one group from CSV text. Each coach is created as an
 * individual linked to the group, approved, and emailed an activation link.
 * Idempotent: existing emails are skipped, not duplicated.
 *
 * CSV columns (header row required): First Name, Last Name, Email, Cell,
 * Address, City, Country.
 */
export async function importCoachesForGroup(
  groupId: string,
  csvText: string,
): Promise<ImportCoachesResult> {
  const payload = await getAdminPayload()
  if (!payload) return { ok: false, error: 'You must be signed in as an admin to do that.' }

  if (!groupId) return { ok: false, error: 'Pick an organization first.' }

  // Resolve and validate the group.
  type GroupDoc = { id: string; accountType?: string; organisationName?: string; email?: string }
  let group: GroupDoc | null = null
  try {
    group = (await payload.findByID({
      collection: 'partners',
      id: groupId,
      depth: 0,
      overrideAccess: true,
    })) as unknown as GroupDoc
  } catch {
    group = null
  }
  if (!group) return { ok: false, error: 'That organization could not be found.' }
  if (group.accountType !== 'group') {
    return { ok: false, error: 'That account is not an organization (group).' }
  }

  let records: Record<string, string>[]
  try {
    records = parseCsv(csvText)
  } catch {
    return { ok: false, error: 'Could not read the CSV. Check the file and try again.' }
  }
  if (!records.length) return { ok: false, error: 'The CSV has no rows.' }

  const rows: CoachRowResult[] = []
  let created = 0
  let skipped = 0
  let failed = 0

  for (const r of records) {
    const email = (r['email'] || '').trim().toLowerCase()
    const firstName = (r['first name'] || '').trim()
    const lastName = (r['last name'] || '').trim()
    const name = [firstName, lastName].filter(Boolean).join(' ') || email || '(unnamed row)'

    if (!email || !firstName || !lastName) {
      rows.push({ email, name, outcome: 'skipped', message: 'Missing name or email' })
      skipped++
      continue
    }

    try {
      const existing = await payload.find({
        collection: 'partners',
        where: { email: { equals: email } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      })
      if (existing.docs.length) {
        rows.push({ email, name, outcome: 'skipped', message: 'Already exists' })
        skipped++
        continue
      }

      await payload.create({
        collection: 'partners',
        overrideAccess: true,
        data: {
          firstName,
          lastName,
          email,
          phone: (r['cell'] || '').trim() || undefined,
          address: (r['address'] || '').trim() || undefined,
          city: (r['city'] || '').trim() || undefined,
          country: (r['country'] || '').trim() || undefined,
          accountType: 'individual',
          group: group.id,
          password: randomBytes(32).toString('hex'),
          status: 'approved',
          source: 'group',
        },
      })
      await sendPartnerActivation(payload, { email, firstName })
      rows.push({ email, name, outcome: 'created' })
      created++
    } catch (error) {
      console.error(`Failed to import coach ${email}`, error)
      rows.push({ email, name, outcome: 'failed', message: 'Create failed' })
      failed++
    }
  }

  return { ok: true, created, skipped, failed, rows }
}

export type PartnerInput = {
  firstName: string
  lastName: string
  email: string
  phone?: string
  address?: string
  city?: string
  country?: string
  /** Optional organization (group) to link this individual to. */
  groupId?: string
}

export type CreatePartnerResult =
  | { ok: true; id: string; email: string }
  | { ok: false; error: string }

/**
 * Create a single individual partner, approved, and email an activation link.
 * Account type is always 'individual' (organizations are created via their own
 * flow); an optional group links the partner to an organization. No password is
 * set here — the activation link lets the partner set their own.
 */
export async function createPartner(input: PartnerInput): Promise<CreatePartnerResult> {
  const payload = await getAdminPayload()
  if (!payload) return { ok: false, error: 'You must be signed in as an admin to do that.' }

  const firstName = input.firstName?.trim()
  const lastName = input.lastName?.trim()
  const email = input.email?.trim().toLowerCase()

  if (!firstName || !lastName) return { ok: false, error: 'First and last name are required.' }
  if (!email || !email.includes('@')) return { ok: false, error: 'A valid email is required.' }

  try {
    const existing = await payload.find({
      collection: 'partners',
      where: { email: { equals: email } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    if (existing.docs.length) return { ok: false, error: `${email} already exists.` }

    let groupId: string | undefined
    if (input.groupId) {
      try {
        const g = (await payload.findByID({
          collection: 'partners',
          id: input.groupId,
          depth: 0,
          overrideAccess: true,
        })) as { accountType?: string } | null
        if (g?.accountType !== 'group') return { ok: false, error: 'The selected organization is not valid.' }
        groupId = input.groupId
      } catch {
        return { ok: false, error: 'The selected organization could not be found.' }
      }
    }

    const created = await payload.create({
      collection: 'partners',
      overrideAccess: true,
      data: {
        firstName,
        lastName,
        email,
        phone: input.phone?.trim() || undefined,
        address: input.address?.trim() || undefined,
        city: input.city?.trim() || undefined,
        country: input.country?.trim() || undefined,
        accountType: 'individual',
        group: groupId,
        password: randomBytes(32).toString('hex'),
        status: 'approved',
        source: groupId ? 'group' : 'migrated',
      },
    })

    await sendPartnerActivation(payload, { email, firstName })
    return { ok: true, id: String(created.id), email }
  } catch (error) {
    console.error('Failed to create partner', error)
    return { ok: false, error: 'Could not create the partner. Please try again.' }
  }
}

export type CoachListRow = {
  id: string
  name: string
  email: string
  status?: string
  createdAt?: string
}

export type ListCoachesResult =
  | { ok: true; coaches: CoachListRow[] }
  | { ok: false; error: string }

/** List the individual partners (coaches) linked to one organization. */
export async function listCoachesForGroup(groupId: string): Promise<ListCoachesResult> {
  const payload = await getAdminPayload()
  if (!payload) return { ok: false, error: 'You must be signed in as an admin to do that.' }
  if (!groupId) return { ok: false, error: 'No organization specified.' }

  try {
    const { docs } = await payload.find({
      collection: 'partners',
      where: { and: [{ accountType: { equals: 'individual' } }, { group: { equals: groupId } }] },
      sort: 'label',
      limit: 1000,
      depth: 0,
      overrideAccess: true,
    })
    const coaches: CoachListRow[] = docs.map((d) => ({
      id: String(d.id),
      name:
        (d.label as string) ||
        [d.firstName, d.lastName].filter(Boolean).join(' ') ||
        d.email,
      email: d.email,
      status: d.status,
      createdAt: d.createdAt,
    }))
    return { ok: true, coaches }
  } catch (error) {
    console.error('Failed to list coaches', error)
    return { ok: false, error: 'Could not load coaches.' }
  }
}

export type PartnerFull = {
  id: string
  accountType: 'individual' | 'group'
  firstName: string
  lastName: string
  email: string
  phone: string
  address: string
  city: string
  country: string
  organisationName: string
  status: string
  groupId: string | null
}

export type GetPartnerResult = { ok: true; partner: PartnerFull } | { ok: false; error: string }

/** Load one partner's editable fields for the custom edit panel. */
export async function getPartner(id: string): Promise<GetPartnerResult> {
  const payload = await getAdminPayload()
  if (!payload) return { ok: false, error: 'You must be signed in as an admin to do that.' }
  try {
    const d = (await payload.findByID({
      collection: 'partners',
      id,
      depth: 0,
      overrideAccess: true,
    })) as unknown as Record<string, unknown>
    const group = d.group
    return {
      ok: true,
      partner: {
        id: String(d.id),
        accountType: (d.accountType as 'individual' | 'group') || 'individual',
        firstName: (d.firstName as string) || '',
        lastName: (d.lastName as string) || '',
        email: (d.email as string) || '',
        phone: (d.phone as string) || '',
        address: (d.address as string) || '',
        city: (d.city as string) || '',
        country: (d.country as string) || '',
        organisationName: (d.organisationName as string) || '',
        status: (d.status as string) || 'pending',
        groupId: typeof group === 'object' ? ((group as { id?: string })?.id ?? null) : ((group as string) ?? null),
      },
    }
  } catch {
    return { ok: false, error: 'That partner could not be found.' }
  }
}

export type UpdatePartnerInput = {
  firstName?: string
  lastName?: string
  phone?: string
  address?: string
  city?: string
  country?: string
  /** Groups only — the organisation name. */
  organisationName?: string
  /** Individuals only — the linked organization ('' clears it). */
  groupId?: string | null
  status?: 'approved' | 'pending' | 'suspended'
}

export type UpdatePartnerResult =
  | { ok: true; name: string; status: string }
  | { ok: false; error: string }

/**
 * Update a partner's editable fields. Logo, source, account type and the login
 * email are never changed here. For groups the organisation name is editable; for
 * individuals the linked organization is.
 */
export async function updatePartner(id: string, input: UpdatePartnerInput): Promise<UpdatePartnerResult> {
  const payload = await getAdminPayload()
  if (!payload) return { ok: false, error: 'You must be signed in as an admin to do that.' }

  try {
    const existing = (await payload.findByID({
      collection: 'partners',
      id,
      depth: 0,
      overrideAccess: true,
    })) as unknown as { accountType?: string }
    const isGroup = existing?.accountType === 'group'

    const firstName = input.firstName?.trim()
    const lastName = input.lastName?.trim()
    if (firstName === '' || lastName === '') {
      return { ok: false, error: 'First and last name cannot be empty.' }
    }

    const data: Record<string, unknown> = {}
    if (firstName !== undefined) data.firstName = firstName
    if (lastName !== undefined) data.lastName = lastName
    if (input.phone !== undefined) data.phone = input.phone.trim() || undefined
    if (input.address !== undefined) data.address = input.address.trim() || undefined
    if (input.city !== undefined) data.city = input.city.trim() || undefined
    if (input.country !== undefined) data.country = input.country.trim() || undefined
    if (input.status) data.status = input.status

    if (isGroup) {
      if (input.organisationName !== undefined) {
        const name = input.organisationName.trim()
        if (!name) return { ok: false, error: 'An organisation needs a name.' }
        data.organisationName = name
      }
    } else if (input.groupId !== undefined) {
      data.group = input.groupId ? input.groupId : null
    }

    const updated = (await payload.update({
      collection: 'partners',
      id,
      data,
      overrideAccess: true,
    })) as unknown as { label?: string; organisationName?: string; firstName?: string; lastName?: string; email?: string; status?: string }

    const name =
      updated.label ||
      (isGroup
        ? updated.organisationName
        : [updated.firstName, updated.lastName].filter(Boolean).join(' ')) ||
      updated.email ||
      ''
    return { ok: true, name, status: updated.status || 'pending' }
  } catch (error) {
    console.error('Failed to update partner', error)
    return { ok: false, error: 'Could not save the changes. Please try again.' }
  }
}
