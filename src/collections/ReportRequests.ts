import type { CollectionConfig } from 'payload'
import { submissionAccess } from './submissionFields'

export const ReportRequests: CollectionConfig = {
  slug: 'report-requests',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'report', 'status', 'createdAt'],
    group: 'Submissions',
  },
  access: submissionAccess,
  fields: [
    {
      name: 'email',
      type: 'email',
      required: true,
    },
    {
      name: 'name',
      type: 'text',
      admin: { description: 'Captured when the request comes from a gated download form.' },
    },
    {
      name: 'organisation',
      type: 'text',
    },
    {
      name: 'report',
      type: 'text',
      required: true,
      defaultValue: 'The Africa Workforce Report',
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      options: [
        { label: 'Not sent yet', value: 'pending' },
        { label: 'Report sent', value: 'sent' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
  ],
  timestamps: true,
}
