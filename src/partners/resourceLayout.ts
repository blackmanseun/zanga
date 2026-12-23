import type { ResourceDoc } from '@/components/resources/ResourceCard'

/**
 * Deliberate ordering and sub-section grouping for the resource section pages,
 * transcribed from the client's microsite content. The CMS stores a flat
 * `category` per resource, so we map resources into the content's structure by
 * title here. Titles match the CMS (seeded) titles exactly.
 */

// ── About Zanga African Metrics: a flat list in content order ────────────────
export const ABOUT_ZANGA_ORDER = [
  'Zanga Company Brochure',
  'Zanga Prospectus 2025',
  'Data Protection Policy',
]

// ── Assessments & Analytics: groups → sub-sections → ordered titles ──────────
export type LayoutGroup = {
  title: string
  /** Shorter label for the section filter chip; falls back to `title`. */
  filterLabel?: string
  lead?: string
  subsections: { title?: string; titles: string[] }[]
}

export const ASSESSMENTS_LAYOUT: LayoutGroup[] = [
  {
    title: 'Start here: shared foundations',
    filterLabel: 'Start here',
    lead: 'Three resources support both the Leadership Competency Assessment and the Zanga 360. They are worth returning to before any client work.',
    subsections: [
      {
        titles: [
          'Certified Coaches Toolkit',
          'Zanga Competency Framework: Pillars and Competencies',
          'Coach Guidance Note: Individual and 360 Scores',
        ],
      },
    ],
  },
  {
    title: 'Leadership Competency Assessment',
    filterLabel: 'Zanga Leadership Competency Assessment',
    lead: 'The self-assessment takes about 25 minutes and gives a leader a clear view of where they stand across the four pillars. These resources help you set it up well and run a debrief that moves from scores to practical next steps.',
    subsections: [
      { title: 'Setting up', titles: ['Participant Invitation Email Template'] },
      {
        title: 'Debrief toolkit',
        titles: [
          'Master Coach Resource: Debriefing the Individual Report',
          'Conversation Guide: Individual Report',
        ],
      },
    ],
  },
  {
    title: 'Zanga 360 Feedback to Manager',
    lead: 'A 360 Feedback to Manager helps a manager understand how their leadership is experienced by others. Its value depends on raters completing their feedback, and on the conversation that follows. These resources support both.',
    subsections: [
      {
        title: 'Deploying a 360',
        titles: ['Client Onboarding FAQ', 'Getting Raters to the Finish Line: Coach Field Guide'],
      },
      {
        title: 'Debrief toolkit',
        titles: [
          'Coach Guide: 360 Feedback to Manager Report',
          'Understanding the 360 Report: Coach Supplementary Resource',
          'Conversation Guide: 360 Feedback',
        ],
      },
    ],
  },
  {
    title: 'Participant resources',
    lead: 'Share these with the leaders you support. They help participants complete their assessment and understand their report, before and after the debrief.',
    subsections: [
      {
        titles: [
          'How to Complete Your Assessment: Video Guides',
          'Understanding Your Scores',
          'Understanding the Zanga Cultural Dimensions',
          'Development Worksheet',
        ],
      },
    ],
  },
]

// ── Marketing Resources: groups → ordered titles ─────────────────────────────
export const MARKETING_LAYOUT: LayoutGroup[] = [
  {
    title: 'One-page product briefs',
    lead: "Five briefs, each built around a question many leadership teams find hard to answer. Each one includes three reflective questions, the Zanga package that helps answer them, what the client will be able to see, what changes, a client quote and indicative investment. Choose the brief that best matches your client's concern.",
    subsections: [
      {
        titles: [
          'Pipeline: Talent Review Bundle',
          'Visibility: Leadership Visibility Bundle',
          'Engagement: Engagement and Action Bundle',
          'Fairness: Defensible Decisions Bundle',
          'Capability: Leadership Development Bundle',
        ],
      },
    ],
  },
  {
    title: 'Sample reports',
    subsections: [
      {
        titles: [
          'Sample Leadership Competency Assessment Report',
          'Sample Zanga 360 Report',
        ],
      },
    ],
  },
  {
    title: 'Selling tools',
    subsections: [
      {
        titles: [
          'Coaches Pitch Deck',
          'Coach and Business Partner Programme',
          'Zanga in Practice: Case Studies',
          'Zanga Solutions Rate Card',
        ],
      },
    ],
  },
]

/** Sort resources to match a titles list; anything not listed is appended. */
export function orderByTitles(resources: ResourceDoc[], titles: string[]): ResourceDoc[] {
  const rank = new Map(titles.map((t, i) => [t, i] as const))
  return [...resources].sort((a, b) => {
    const ra = rank.get(a.title) ?? Number.MAX_SAFE_INTEGER
    const rb = rank.get(b.title) ?? Number.MAX_SAFE_INTEGER
    return ra - rb
  })
}

export type RenderGroup = {
  title: string
  filterLabel?: string
  lead?: string
  subsections: { title?: string; resources: ResourceDoc[] }[]
}

/**
 * Fold a flat resource list into the layout's groups/sub-sections. Resources
 * whose title isn't in the layout are collected into a trailing "More" group so
 * nothing silently disappears if the CMS gains an item.
 */
export function groupResources(resources: ResourceDoc[], layout: LayoutGroup[]): RenderGroup[] {
  const byTitle = new Map(resources.map((r) => [r.title, r] as const))
  const used = new Set<string>()

  const groups: RenderGroup[] = layout.map((g) => ({
    title: g.title,
    filterLabel: g.filterLabel,
    lead: g.lead,
    subsections: g.subsections.map((sub) => ({
      title: sub.title,
      resources: sub.titles
        .map((t) => {
          const r = byTitle.get(t)
          if (r) used.add(t)
          return r
        })
        .filter((r): r is ResourceDoc => Boolean(r)),
    })),
  }))

  const leftovers = resources.filter((r) => !used.has(r.title))
  if (leftovers.length) {
    groups.push({ title: 'More resources', subsections: [{ resources: leftovers }] })
  }
  return groups
}
