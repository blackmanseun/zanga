'use server'

import { randomBytes } from 'node:crypto'
import { getPayload } from 'payload'
import config from '@payload-config'
import { headers as nextHeaders } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { HONEYPOT_FIELD } from '@/forms/options'
import { createOdooLead } from '@/forms/odoo'
import { sendResetEmail } from '@/email/partnerEmails'
import { partnerUrl } from '@/lib/siteUrl'
import { uploadPartnerAvatar } from '@/lib/cloudinaryAvatar'

export type AuthResult = { ok: true; message?: string } | { ok: false; error: string }
export type AvatarResult = { ok: true; url: string } | { ok: false; error: string }

const MAX_AVATAR_BYTES = 5 * 1024 * 1024 // 5MB

const GENERIC_ERROR = 'Something went wrong. Please try again in a moment.'
const MIN_PASSWORD = 8

const text = (formData: FormData, name: string) => {
  const value = formData.get(name)
  return typeof value === 'string' ? value.trim() : ''
}
const optional = (value: string) => value || undefined
const isBot = (formData: FormData) => text(formData, HONEYPOT_FIELD) !== ''

const resetLink = (token: string) => partnerUrl(`/partners/reset/${token}`)

/**
 * Self-serve partner signup. Always creates the account as `pending` /
 * `self-signup` regardless of any submitted status, and runs with
 * overrideAccess because the `partners` collection forbids open creation.
 *
 * No password is collected here: an admin must approve the account first, and on
 * approval the partner is emailed a one-time activation link to set their own
 * password (same flow as migrated partners). See the approval hook in
 * src/collections/Partners.ts.
 */
export async function registerPartner(formData: FormData): Promise<AuthResult> {
  if (isBot(formData)) return { ok: true }

  const firstName = text(formData, 'firstName')
  const lastName = text(formData, 'lastName')
  const email = text(formData, 'email').toLowerCase()
  const phone = optional(text(formData, 'phone'))
  const country = optional(text(formData, 'country'))
  const accountType = text(formData, 'accountType') === 'group' ? 'group' : 'individual'
  const organisationName = optional(text(formData, 'organisationName'))

  if (!firstName || !lastName || !email) {
    return { ok: false, error: 'Please provide your first name, last name and email.' }
  }
  if (accountType === 'group' && !organisationName) {
    return { ok: false, error: 'Please enter your organisation / group name.' }
  }

  const EXISTS_ERROR =
    'An account with this email already exists. Try signing in, or reset your password if you’ve forgotten it.'

  let created = false
  try {
    const payload = await getPayload({ config })

    // Explicitly flag a repeat signup: Payload's own duplicate-email error comes
    // back as a generic validation error, so check first and give a clear message.
    const existing = await payload.find({
      collection: 'partners',
      where: { email: { equals: email } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    if (existing.totalDocs > 0) {
      return { ok: false, error: EXISTS_ERROR }
    }

    await payload.create({
      collection: 'partners',
      overrideAccess: true,
      data: {
        firstName,
        lastName,
        email,
        phone,
        country,
        accountType,
        ...(organisationName ? { organisationName } : {}),
        // Auth collections require a password at creation. The partner never uses
        // this random one — they set their own via the activation link on approval.
        password: randomBytes(32).toString('hex'),
        status: 'pending',
        // Group (organization) signups are a group sign-up; lone people are individual.
        source: accountType === 'group' ? 'group' : 'self-signup',
      },
    })
    created = true
  } catch (error) {
    // Fallback: catch a duplicate that slipped past the pre-check (race condition).
    const message = error instanceof Error ? error.message : ''
    if (/duplicate|unique|already|registered/i.test(message)) {
      return { ok: false, error: EXISTS_ERROR }
    }
    console.error('Partner signup failed', error)
    return { ok: false, error: GENERIC_ERROR }
  }

  // Additive: alert the team in Odoo CRM. Never fails the signup.
  if (created) {
    const isGroup = accountType === 'group'
    await createOdooLead({
      name: `Partner signup — ${isGroup ? organisationName : `${firstName} ${lastName}`}`,
      contactName: `${firstName} ${lastName}`,
      email,
      phone,
      details: [
        ['Account type', isGroup ? 'Group' : 'Individual'],
        ...(isGroup ? [['Organisation', organisationName] as [string, string | undefined]] : []),
        ['First name', firstName],
        ['Last name', lastName],
        ['Email', email],
        ['Phone', phone],
        ['Country', country],
        ['Type', 'Self-serve partner account signup (pending approval)'],
      ],
    })
  }

  return {
    ok: true,
    message:
      'Thanks for signing up. Your account is pending approval — once it’s approved, we’ll email you a link to set your password and sign in.',
  }
}

/**
 * Start a password reset. Generates a reset token (without Payload's built-in
 * mailer) and sends our own Brevo email. Always reports success so the response
 * never reveals whether an address has an account.
 */
export async function requestPasswordReset(formData: FormData): Promise<AuthResult> {
  if (isBot(formData)) return { ok: true }

  const email = text(formData, 'email').toLowerCase()
  const generic: AuthResult = {
    ok: true,
    message: 'If an account exists for that email, a password reset link is on its way.',
  }
  if (!email) return generic

  try {
    const payload = await getPayload({ config })
    const token = await payload.forgotPassword({
      collection: 'partners',
      data: { email },
      disableEmail: true,
    })
    if (token) {
      const partner = await payload
        .find({ collection: 'partners', where: { email: { equals: email } }, limit: 1, overrideAccess: true })
        .then((r) => r.docs[0] as { firstName?: string } | undefined)
      await sendResetEmail({ to: email, firstName: partner?.firstName, link: resetLink(token) })
    }
  } catch (error) {
    // Includes "no user found" — swallow it so the response stays uniform.
    console.error('Password reset request failed (suppressed to avoid enumeration)', error)
  }

  return generic
}

/**
 * Complete a password reset or first-time activation: both use the same reset
 * token. On success the partner is sent to the login page to sign in afresh.
 */
export async function setPassword(formData: FormData): Promise<AuthResult> {
  const token = text(formData, 'token')
  const password = text(formData, 'password')
  const confirm = text(formData, 'confirmPassword')

  if (!token) return { ok: false, error: 'This link is invalid. Please request a new one.' }
  if (password.length < MIN_PASSWORD) {
    return { ok: false, error: `Password must be at least ${MIN_PASSWORD} characters.` }
  }
  if (password !== confirm) return { ok: false, error: 'The two passwords do not match.' }

  try {
    const payload = await getPayload({ config })
    await payload.resetPassword({
      collection: 'partners',
      data: { token, password },
      overrideAccess: true,
    })
  } catch (error) {
    console.error('Set password failed', error)
    return { ok: false, error: 'This link is invalid or has expired. Please request a new one.' }
  }

  return { ok: true, message: 'Your password has been set. You can now sign in.' }
}

/**
 * Update the signed-in partner's own profile. Resolves the partner from the
 * session (never a client-supplied id) and only ever writes their own record,
 * so there is no way to edit another account. Email, status and source are not
 * editable here — email is the login, and status/source are admin-controlled.
 */
export async function updatePartnerProfile(formData: FormData): Promise<AuthResult> {
  const firstName = text(formData, 'firstName')
  const lastName = text(formData, 'lastName')
  if (!firstName || !lastName) {
    return { ok: false, error: 'First and last name are required.' }
  }

  try {
    const payload = await getPayload({ config })
    const { user } = await payload.auth({ headers: await nextHeaders() })
    if (!user || user.collection !== 'partners') {
      return { ok: false, error: 'Please sign in again to update your details.' }
    }

    await payload.update({
      collection: 'partners',
      id: user.id,
      overrideAccess: true,
      data: {
        firstName,
        lastName,
        phone: text(formData, 'phone'),
        address: text(formData, 'address'),
        city: text(formData, 'city'),
        country: text(formData, 'country'),
      },
    })
  } catch (error) {
    console.error('Partner profile update failed', error)
    return { ok: false, error: GENERIC_ERROR }
  }

  revalidatePath('/partners/account')
  return { ok: true, message: 'Your details have been updated.' }
}

/**
 * Upload (or replace) the signed-in partner's profile picture. The image arrives
 * already cropped to a square from the client; this validates size/type, pushes
 * it to Cloudinary (its own folder, one file per partner), and stores the URL.
 */
export async function updatePartnerAvatar(formData: FormData): Promise<AvatarResult> {
  const file = formData.get('avatar')
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: 'Please choose an image to upload.' }
  }
  if (!file.type.startsWith('image/')) {
    return { ok: false, error: 'Please upload an image file.' }
  }
  if (file.size > MAX_AVATAR_BYTES) {
    return { ok: false, error: 'Image must be 5MB or smaller.' }
  }

  try {
    const payload = await getPayload({ config })
    const { user } = await payload.auth({ headers: await nextHeaders() })
    if (!user || user.collection !== 'partners') {
      return { ok: false, error: 'Please sign in again to update your photo.' }
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const url = await uploadPartnerAvatar(String(user.id), buffer)
    if (!url) {
      return { ok: false, error: 'We couldn’t upload your photo just now. Please try again.' }
    }

    await payload.update({
      collection: 'partners',
      id: user.id,
      overrideAccess: true,
      data: { photoUrl: url },
    })

    revalidatePath('/partners/account')
    return { ok: true, url }
  } catch (error) {
    console.error('Partner avatar update failed', error)
    return { ok: false, error: GENERIC_ERROR }
  }
}

/**
 * Change the signed-in partner's password in place (they're already logged in,
 * so no email round-trip). The current password is verified first; a correct
 * one proceeds, a wrong one is reported without revealing anything else.
 */
export async function changePartnerPassword(formData: FormData): Promise<AuthResult> {
  const current = text(formData, 'currentPassword')
  const password = text(formData, 'password')
  const confirm = text(formData, 'confirmPassword')

  if (!current) return { ok: false, error: 'Please enter your current password.' }
  if (password.length < MIN_PASSWORD) {
    return { ok: false, error: `New password must be at least ${MIN_PASSWORD} characters.` }
  }
  if (password !== confirm) return { ok: false, error: 'The two new passwords do not match.' }
  if (password === current) {
    return { ok: false, error: 'Your new password must be different from your current one.' }
  }

  try {
    const payload = await getPayload({ config })
    const { user } = await payload.auth({ headers: await nextHeaders() })
    if (!user || user.collection !== 'partners') {
      return { ok: false, error: 'Please sign in again to change your password.' }
    }
    const email = (user as { email: string }).email

    // Verify the current password by attempting a login with it.
    try {
      await payload.login({ collection: 'partners', data: { email, password: current } })
    } catch {
      return { ok: false, error: 'Your current password is incorrect.' }
    }

    await payload.update({
      collection: 'partners',
      id: user.id,
      overrideAccess: true,
      data: { password },
    })
  } catch (error) {
    console.error('Partner password change failed', error)
    return { ok: false, error: GENERIC_ERROR }
  }

  return { ok: true, message: 'Your password has been changed.' }
}
