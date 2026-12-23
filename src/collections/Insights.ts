import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminOrEditor } from '../access'

/**
 * Articles, insights and thought-leadership publications shown on /insights.
 * Most are public (anyone can download); some are partner-only and gated to
 * approved, signed-in partners on both the page and the /insights/:id/download
 * route. Files live in protected-media (R2) so all uploads share one storage
 * path. An insight can carry a second file (e.g. a report plus its slides),
 * each with its own download-button label.
 */
export const Insights: CollectionConfig = {
  slug: 'insights',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'accessLevel', 'published'],
    group: 'Library',
    description: 'Thought-leadership publications shown on /insights.',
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
        description: 'Short card line (~15 words) shown on the insight tile.',
      },
    },
    {
      name: 'description',
      type: 'textarea',
      admin: {
        description: "Fuller description (40–60 words) shown on the insight's own page. Blank lines start new paragraphs.",
      },
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description:
          'Cover image shown on the insight card and page. Leave empty to use an auto-generated branded cover (seedInsightCovers script).',
      },
    },
    {
      name: 'category',
      type: 'text',
      admin: {
        description: 'Type, e.g. Research or Insight. Drives the filter chips on /insights.',
      },
    },
    {
      name: 'accessLevel',
      type: 'select',
      required: true,
      defaultValue: 'public',
      options: [
        { label: 'Public — anyone can download', value: 'public' },
        { label: 'Partner-only — approved partners (signed in)', value: 'partner-only' },
      ],
      admin: {
        position: 'sidebar',
        description: 'Partner-only insights are locked to approved partners on the page and the download link.',
      },
    },
    {
      name: 'leadGated',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description:
          'Require an email (lead capture) before download. The visitor fills a short form; the lead is saved to Report Requests and pushed to Odoo CRM, then the download unlocks. Best left off for partner-only insights.',
      },
    },
    {
      name: 'sharing',
      type: 'text',
      admin: {
        description: "Optional sharing note shown on the insight (e.g. 'For partner reference only. Please do not share outside the portal.').",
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
      name: 'buttonLabel',
      type: 'text',
      admin: {
        description: "Primary download button label, e.g. 'Download the report' or 'View the findings'. Defaults to 'Download'.",
      },
    },
    {
      name: 'secondaryFile',
      type: 'upload',
      relationTo: 'protected-media',
      admin: {
        description: 'Optional second download (e.g. presentation slides alongside a report).',
      },
    },
    {
      name: 'secondaryButtonLabel',
      type: 'text',
      admin: {
        description: "Label for the second download button, e.g. 'Download the slides'.",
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
      name: 'publishedDate',
      type: 'date',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'published',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        position: 'sidebar',
        description: 'Uncheck to hide this insight from the public /insights page.',
      },
    },
  ],
  timestamps: true,
}
