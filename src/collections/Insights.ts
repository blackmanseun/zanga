import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminOrEditor } from '../access'

/**
 * Public articles, insights and thought-leadership publications. Unlike the
 * partner Resources library, these are free and readable by anyone — the file
 * is delivered through an open /insights/:id/download route (no entitlement
 * check). The file itself still lives in protected-media (R2) so all uploads go
 * through a single storage path.
 */
export const Insights: CollectionConfig = {
  slug: 'insights',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'publishedDate'],
    group: 'Library',
    description: 'Public thought-leadership publications — free to download.',
  },
  access: {
    read: () => true,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'excerpt',
      type: 'textarea',
      admin: {
        description: 'Short summary shown on the insight card.',
      },
    },
    {
      name: 'category',
      type: 'text',
      admin: {
        description: 'e.g. Leadership, Research, Industry News. Drives the filter chips on /insights.',
      },
    },
    {
      name: 'author',
      type: 'text',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'file',
      type: 'upload',
      relationTo: 'protected-media',
      required: true,
      admin: {
        description: 'The downloadable document (PDF, slides, etc.).',
      },
    },
    {
      name: 'publishedDate',
      type: 'date',
      admin: {
        position: 'sidebar',
      },
    },
  ],
  timestamps: true,
}
