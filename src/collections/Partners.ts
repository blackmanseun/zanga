import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminField, isAdminOrSelf } from '../access'
import { sendApprovalEmail } from '../email/partnerEmails'
import { partnerUrl } from '../lib/siteUrl'

const loginUrl = () => partnerUrl('/partners/login')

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
    useAsTitle: 'email',
    defaultColumns: ['email', 'firstName', 'lastName', 'status', 'source', 'createdAt'],
    group: 'Partners',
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
    // Email the partner when an admin approves a previously-pending account.
    // Migrated accounts are created already-approved and get an activation email
    // from the import script instead, so only approval transitions fire here.
    afterChange: [
      async ({ doc, previousDoc, operation }) => {
        const becameApproved =
          operation === 'update' &&
          (previousDoc as { status?: string })?.status !== 'approved' &&
          (doc as { status?: string })?.status === 'approved'
        if (!becameApproved) return
        const partner = doc as { email?: string; firstName?: string }
        if (!partner.email) return
        await sendApprovalEmail({ to: partner.email, firstName: partner.firstName, loginUrl: loginUrl() })
      },
    ],
  },
  fields: [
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
        { label: 'Self sign-up', value: 'self-signup' },
        { label: 'Migrated (CSV)', value: 'migrated' },
      ],
      access: {
        update: isAdminField,
      },
      admin: {
        position: 'sidebar',
      },
    },
  ],
  timestamps: true,
}
