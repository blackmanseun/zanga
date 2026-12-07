import type { CollectionConfig } from 'payload'
import { submissionAccess, submissionStatus } from './submissionFields'

/**
 * A copy of each completed ScoreApp "Talent Confidence Scorecard" result.
 *
 * Written by the webhook at src/app/(frontend)/api/scoreapp-webhook. The Odoo
 * CRM lead is the connector's primary output; this collection is our own record
 * of the same result, upserted by scoreappResultId so ScoreApp's retries and
 * its separate events (QUIZ_FINISHED, LEAD_SIGNED_UP, LEAD_DETAILS_UPDATED)
 * collapse into a single row — and a later event without scores never
 * overwrites a row that already has them.
 */
export const ScorecardResults: CollectionConfig = {
  slug: 'scorecard-results',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'tier', 'stage', 'scorePercent', 'status', 'createdAt'],
    group: 'Submissions',
  },
  access: submissionAccess,
  fields: [
    {
      name: 'scoreappResultId',
      label: 'ScoreApp result ID',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { readOnly: true, description: 'Unique id from ScoreApp; used to dedupe retries and events.' },
    },
    {
      name: 'name',
      label: 'Lead name',
      type: 'text',
    },
    {
      name: 'email',
      type: 'email',
    },
    {
      name: 'contactName',
      type: 'text',
    },
    {
      name: 'organisation',
      type: 'text',
    },
    {
      name: 'tier',
      type: 'select',
      options: [
        { label: 'Hot', value: 'Hot' },
        { label: 'Warm', value: 'Warm' },
        { label: 'Nurture', value: 'Nurture' },
      ],
    },
    {
      name: 'stage',
      type: 'text',
    },
    {
      name: 'scorePercent',
      label: 'Overall score (%)',
      type: 'number',
    },
    {
      name: 'weakestPillar',
      type: 'text',
    },
    {
      name: 'moment',
      type: 'text',
    },
    {
      name: 'complete',
      label: 'Has scores',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'True once the scored payload has arrived.' },
    },
    {
      name: 'event',
      label: 'Last ScoreApp event',
      type: 'text',
      admin: { readOnly: true },
    },
    {
      name: 'tags',
      type: 'json',
      admin: { description: 'The Odoo tags derived for this result.' },
    },
    {
      name: 'raw',
      label: 'Raw ScoreApp payload',
      type: 'json',
      admin: { description: 'The full webhook payload, kept for reference.' },
    },
    submissionStatus,
  ],
  timestamps: true,
}
