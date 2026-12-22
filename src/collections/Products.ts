import type { CollectionConfig } from 'payload'
import { isAdmin, publicOrPartnerRead } from '../access'
import { accessLevelOptions, currencyOptions, productCategoryOptions } from './shopFields'

/**
 * Shop products (digital materials). Public products are visible to everyone and
 * allow guest checkout; partner-only products are returned ONLY to approved
 * partners and admins. Each product carries an explicit price per currency.
 */
export const Products: CollectionConfig = {
  slug: 'products',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'accessLevel', 'active'],
    group: 'Shop',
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
      name: 'cardLine',
      type: 'text',
      admin: {
        description: 'Short one-line summary shown on the shop tile (~15 words).',
      },
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description:
          'Shown on the shop card and product page. Leave empty to use an auto-generated branded cover (seedProductCovers script).',
      },
    },
    {
      name: 'description',
      type: 'richText',
    },
    {
      name: 'requires',
      type: 'relationship',
      relationTo: 'products',
      hasMany: true,
      admin: {
        description: 'Other products a buyer needs first (prerequisites). Shown on the product page.',
      },
    },
    {
      name: 'requiresNote',
      type: 'text',
      admin: {
        description:
          'A free-text prerequisite for cases that are not a specific product (e.g. "At least one Zanga assessment or Employee Engagement Survey"). Shown on the product page.',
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
        description: 'Partner-only products are invisible to non-partners.',
      },
    },
    {
      name: 'category',
      type: 'select',
      options: productCategoryOptions,
      admin: {
        position: 'sidebar',
        description: 'Used for the shop category filter.',
      },
    },
    {
      name: 'prices',
      type: 'array',
      required: true,
      minRows: 1,
      labels: { singular: 'Price', plural: 'Prices' },
      admin: {
        description: 'One row per currency. One currency is charged per order.',
      },
      fields: [
        {
          name: 'currency',
          type: 'select',
          required: true,
          options: currencyOptions,
        },
        {
          name: 'amount',
          type: 'number',
          required: true,
          min: 0,
        },
      ],
    },
    {
      name: 'file',
      type: 'upload',
      relationTo: 'protected-media',
      admin: {
        description:
          'Optional. The digital file delivered after a verified payment. Leave empty for services — the order is recorded and the fulfilment team is notified instead.',
      },
    },
    {
      name: 'needsOnboarding',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description:
          'Assessment programme that needs cohort setup. On purchase, the buyer is emailed the pre-setup checklist and booking link (instead of the plain receipt) and sees the onboarding steps on the confirmation page.',
      },
    },
    {
      name: 'active',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        position: 'sidebar',
        description: 'Uncheck to hide from the shop without deleting.',
      },
    },
  ],
  timestamps: true,
}
