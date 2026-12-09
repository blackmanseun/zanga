import type { CollectionConfig } from 'payload'
import { isAdmin, publicOrPartnerRead } from '../access'
import { accessLevelOptions } from './shopFields'

/**
 * Resource library. Public resources are readable by anyone; partner-only
 * resources are returned ONLY to approved partners and admins (never listed for
 * non-partners). The file itself lives in protected-media and is delivered via
 * the entitlement-checked download action.
 */
export const Resources: CollectionConfig = {
  slug: 'resources',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'accessLevel', 'category', 'publishedAt'],
    group: 'Library',
  },
  access: {
    read: publicOrPartnerRead,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'description',
      type: 'textarea',
    },
    {
      name: 'sharing',
      type: 'text',
      admin: {
        description:
          "Onward-sharing guidance for coaches (e.g. 'Share with clients', 'Coach only — confidential'). Not a visibility control; it is shown as a note on the resource.",
      },
    },
    {
      name: 'accessLevel',
      type: 'select',
      required: true,
      defaultValue: 'public',
      options: accessLevelOptions,
      admin: {
        position: 'sidebar',
        description: 'Partner-only resources are invisible to non-partners.',
      },
    },
    {
      name: 'file',
      type: 'upload',
      relationTo: 'protected-media',
      required: true,
    },
    {
      name: 'category',
      type: 'text',
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: {
        position: 'sidebar',
      },
    },
  ],
  timestamps: true,
}
