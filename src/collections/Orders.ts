import type { CollectionConfig } from 'payload'
import { isAdmin, ordersRead } from '../access'
import { currencyOptions } from './shopFields'

/**
 * Shop orders. Created by the (future) checkout server action, which computes
 * authoritative line items and totals server-side — never trusting client
 * amounts. A buyer is either a logged-in partner or a guest (email only).
 * Partners can read their own orders; guests track via a ref + email lookup.
 */
export const Orders: CollectionConfig = {
  slug: 'orders',
  admin: {
    useAsTitle: 'orderRef',
    defaultColumns: [
      'orderRef',
      'guestEmail',
      'currency',
      'total',
      'paymentStatus',
      'fulfilmentStatus',
      'createdAt',
    ],
    group: 'Shop',
  },
  access: {
    read: ordersRead,
    // Orders are created by the checkout action (overrideAccess); admins can
    // also create/edit in the panel.
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'orderRef',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        description: 'Unique human-readable reference used for tracking.',
      },
    },
    {
      name: 'partner',
      type: 'relationship',
      relationTo: 'partners',
      admin: {
        description: 'Set when the buyer is a logged-in partner.',
      },
    },
    {
      name: 'guestEmail',
      type: 'email',
      admin: {
        description: 'Set for guest checkout.',
      },
    },
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 1,
      fields: [
        {
          name: 'product',
          type: 'relationship',
          relationTo: 'products',
          required: true,
        },
        {
          name: 'title',
          type: 'text',
          required: true,
          admin: { description: 'Snapshot of the product title at purchase.' },
        },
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
      name: 'currency',
      type: 'select',
      required: true,
      options: currencyOptions,
      admin: { position: 'sidebar' },
    },
    {
      name: 'total',
      type: 'number',
      required: true,
      min: 0,
    },
    {
      name: 'paymentStatus',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Paid', value: 'paid' },
        { label: 'Failed', value: 'failed' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'dpoToken',
      type: 'text',
      admin: {
        position: 'sidebar',
        description: 'DPO transaction token, used for server-side verification.',
      },
    },
    {
      name: 'accessToken',
      type: 'text',
      index: true,
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'Random secret in guest download links, so a guest can re-download from their receipt without logging in.',
      },
    },
    {
      name: 'fulfilmentStatus',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Paid — awaiting fulfilment', value: 'awaiting' },
        { label: 'Delivered', value: 'delivered' },
      ],
      admin: {
        position: 'sidebar',
        description:
          'Set automatically on payment: "Delivered" when every item has a downloadable file, otherwise "Paid — awaiting fulfilment" for the team to action. Mark "Delivered" once a service order is fulfilled.',
      },
    },
  ],
  timestamps: true,
}
