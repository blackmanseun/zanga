import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminField, isAdminOrSelf } from '../access'
import { sendActivationEmail } from '../email/partnerEmails'
import { partnerUrl } from '../lib/siteUrl'

const activationLink = (token: string) => partnerUrl(`/partners/activate/${token}`)
const ACTIVATION_EXPIRATION_MS = 7 * 24 * 60 * 60 * 1000 // 7 days

/**
 * Partner accounts — a SEPARATE auth collection from admin `users`, so partners
 * authenticate on the frontend without any access to the CMS admin.
 *
 * Onboarding (built in later phases):
 *   - New partners self-register via a server action → created with
 *     status 'pending'; an admin approves them in the CMS.
 *   - Existing partners are imported from the client's CSV with status
 *     'approved' and source 'migrated', then emailed an activation link to set
 *     their own password.
 *
 * Profile fields match the migration CSV columns:
 *   First Name, Last Name, Email, Cell, Address, City, Country.
 */
export const Partners: CollectionConfig = {
  slug: 'partners',
  admin: {
    // `label` is a maintained field (see beforeChange + the field def): the
    // organisation name for groups, the contact's name for individuals. Using it
    // as the title means a `group` relationship renders as "Lyncs Africa" instead
    // of the group's email, and document titles read as names, not addresses.
    useAsTitle: 'label',
    // Keep search working across the obvious identifiers even though the title is
    // now `label` (list search otherwise only covers useAsTitle).
    listSearchableFields: ['label', 'organisationName', 'firstName', 'lastName', 'email'],
    defaultColumns: [
      'label',
      'email',
      'accountType',
      'organisationName',
      'group',
      'status',
      'source',
      'createdAt',
    ],
    group: 'Partners',
    // Organizations (groups) are managed in the custom "Organizations" view, so
    // the Partners list shows only individual partners.
    baseListFilter: () => ({ accountType: { equals: 'individual' } }),
    // Hidden from the nav/dashboard: the "Partners" group on the dashboard is
    // rendered by DashboardPartnersGroup, whose cards point to the custom
    // Partners (/admin/partners-list) and Organizations views instead of this
    // raw collection list. The collection and its routes still work.
    hidden: true,
  },
  auth: {
    tokenExpiration: 60 * 60 * 24 * 7, // 7 days
    maxLoginAttempts: 5,
    lockTime: 1000 * 60 * 10, // 10 minutes
  },
  access: {
    // Accounts are created by admins and by the (future) registration/migration
    // server actions, which run with overrideAccess — never by open signup.
    create: isAdmin,
    read: isAdminOrSelf,
    update: isAdminOrSelf,
    delete: isAdmin,
  },
  hooks: {
    // Keep `label` (the admin title) in step with the account: the organisation
    // name for a group, otherwise the contact person's name — falling back to the
    // email. Merged with the existing doc so partial updates (e.g. just `status`)
    // never blank it.
    beforeChange: [
      ({ data, originalDoc }) => {
        const m = { ...(originalDoc ?? {}), ...(data ?? {}) } as {
          accountType?: string
          organisationName?: string
          firstName?: string
          lastName?: string
          email?: string
        }
        const label =
          m.accountType === 'group'
            ? m.organisationName || m.email || ''
            : [m.firstName, m.lastName].filter(Boolean).join(' ') || m.email || ''
        return { ...data, label }
      },
    ],
    // Block sign-in until an admin has approved the account.
    beforeLogin: [
      async ({ user }) => {
        const status = (user as { status?: string })?.status
        if (status !== 'approved') {
          throw new Error(
            'Your partner account is pending approval. You will be able to sign in once it has been approved.',
          )
        }
      },
    ],
    // When an admin approves a previously-pending (self-signup) account, email the
    // partner a one-time activation link to set their own password and sign in.
    // Migrated accounts are created already-approved and get their activation email
    // from the import script instead, so only approval transitions fire here.
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        const becameApproved =
          operation === 'update' &&
          (previousDoc as { status?: string })?.status !== 'approved' &&
          (doc as { status?: string })?.status === 'approved'
        if (!becameApproved) return
        const partner = doc as {
          email?: string
          firstName?: string
          accountType?: string
          organisationName?: string
        }
        if (!partner.email) return
        try {
          // forgotPassword issues the reset/activation token; we send our own email.
          // Pass `req` so this token write joins the approval's OWN transaction —
          // otherwise it opens a second transaction against the same doc and Mongo
          // rejects it with a write conflict, and no email ever goes out.
          const token = await req.payload.forgotPassword({
            collection: 'partners',
            data: { email: partner.email },
            disableEmail: true,
            expiration: ACTIVATION_EXPIRATION_MS,
            req,
          })
          await sendActivationEmail({
            to: partner.email,
            firstName: partner.firstName,
            link: activationLink(token),
            organisationName: partner.accountType === 'group' ? partner.organisationName : undefined,
          })
        } catch (error) {
          // Never fail the admin's save because an email couldn't be sent.
          console.error(`Partner approval: activation email failed for ${partner.email}`, error)
        }
      },
    ],
  },
  fields: [
    {
      // Admin display name — maintained by the beforeChange hook above (org name for
      // groups, contact name for individuals). Read-only; drives useAsTitle, the
      // "Name" column, and how a `group` relationship renders elsewhere.
      name: 'label',
      label: 'Name',
      type: 'text',
      admin: { readOnly: true, description: 'Auto-set: organisation name for groups, contact name otherwise.' },
    },
    {
      name: 'firstName',
      type: 'text',
      required: true,
    },
    {
      name: 'lastName',
      type: 'text',
      required: true,
    },
    // --- Profile (from the migration CSV) ---
    {
      name: 'phone',
      type: 'text',
      admin: { description: 'Contact number (CSV column "Cell").' },
    },
    {
      name: 'address',
      type: 'text',
    },
    {
      name: 'city',
      type: 'text',
    },
    {
      name: 'country',
      type: 'text',
    },
    {
      name: 'photoUrl',
      type: 'text',
      admin: {
        description: 'Cloudinary URL of the partner-uploaded profile picture (zanga-partners/avatars).',
      },
    },
    // --- Group / account type ---
    // Two account types: an Individual (the default) or a Group. A "coach" is simply
    // an Individual whose `group` points at a Group — same billing and approval as any
    // individual; the link is organisational. Groups get coach-management views and a
    // logo on their dashboard.
    {
      name: 'accountType',
      type: 'select',
      required: true,
      defaultValue: 'individual',
      saveToJWT: true,
      options: [
        { label: 'Individual', value: 'individual' },
        { label: 'Group', value: 'group' },
      ],
      access: {
        // Partners can't change their own type; set at creation or by an admin.
        update: isAdminField,
      },
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'A Group manages coaches and has a logo. A coach is an Individual linked to a Group. Set at creation; not editable here.',
      },
    },
    {
      name: 'organisationName',
      type: 'text',
      validate: (value: unknown, { data }: { data?: { accountType?: string } }) => {
        if (data?.accountType === 'group' && !String(value ?? '').trim()) {
          return 'A group account needs an organisation name.'
        }
        return true
      },
      admin: {
        condition: (data) => data?.accountType === 'group',
        description: 'The group / organisation name. First/last name is the contact person.',
      },
    },
    {
      name: 'group',
      type: 'relationship',
      relationTo: 'partners',
      saveToJWT: true,
      filterOptions: () => ({ accountType: { equals: 'group' } }),
      access: {
        update: isAdminField,
      },
      admin: {
        position: 'sidebar',
        condition: (data) => data?.accountType !== 'group',
        description: 'For a coach: the Group this individual belongs to.',
      },
    },
    {
      name: 'logoUrl',
      type: 'text',
      admin: {
        position: 'sidebar',
        readOnly: true,
        condition: (data) => data?.accountType === 'group',
        description: 'Cloudinary URL of the Group logo (set on the group dashboard). Not editable here.',
      },
    },
    // --- Lifecycle (admin-controlled) ---
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      saveToJWT: true,
      options: [
        { label: 'Pending approval', value: 'pending' },
        { label: 'Approved', value: 'approved' },
        { label: 'Suspended', value: 'suspended' },
      ],
      access: {
        // Partners can never change their own approval state.
        update: isAdminField,
      },
      admin: {
        position: 'sidebar',
        description: 'Controls whether the partner can sign in. Only approved partners can log in.',
      },
    },
    {
      name: 'source',
      type: 'select',
      required: true,
      defaultValue: 'self-signup',
      options: [
        // Stored values are kept stable to avoid a data migration; only labels changed.
        { label: 'Individual sign-up', value: 'self-signup' },
        { label: 'Group sign-up', value: 'group' },
        { label: 'CSV', value: 'migrated' },
      ],
      access: {
        update: isAdminField,
      },
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
    },
  ],
  timestamps: true,
}
