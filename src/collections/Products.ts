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
      name: 'description',
      type: 'richText',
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
      required: true,
      admin: {
        description: 'The digital file delivered to the buyer after a verified payment.',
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
