/**
 * Apply the client's "Insights and Research Descriptions" copy to the already
 * seeded insight records (from seedInsights.ts). Run once:
 *
 *   npx payload run src/scripts/applyInsightsContent.ts
 *
 * It is idempotent — safe to re-run. It:
 *   - merges the Sensemaking report + slides into ONE public insight with two
 *     download buttons (the slides become the secondary file; the standalone
 *     slides record is removed, its file kept),
 *   - fills card line / description / category / button labels,
 *   - sets Marketing Strategy 2025 and the Practitioners survey to partner-only
 *     (retitling "Franchise Business Insights"),
 *   - hides the Human Capital Insights Report 2026 (no copy supplied yet).
 */
import { getPayload } from 'payload'
import config from '@payload-config'

type Doc = { id: string; title?: string; file?: string | { id: string } | null; secondaryFile?: string | { id: string } | null }

const mediaId = (f: Doc['file']): string | undefined =>
  f ? (typeof f === 'object' ? f.id : f) : undefined

const payload = await getPayload({ config })

const { docs } = await payload.find({ collection: 'insights', limit: 500, depth: 0, overrideAccess: true })
const all = docs as unknown as Doc[]
const byTitle = (...titles: string[]) => all.find((d) => d.title && titles.includes(d.title))

const log: string[] = []

// --- Leaders' Sensemaking: merge report + slides into one public insight ---
const report = byTitle('Leader Sensemaking in High-Context Organisations', "Leaders' Sensemaking in High-Context Organisations")
const slides = byTitle('Leader Sensemaking — Presentation Slides')
if (report) {
  const slidesMedia = slides ? mediaId(slides.file) : mediaId(report.secondaryFile)
  await payload.update({
    collection: 'insights',
    id: report.id,
    overrideAccess: true,
    data: {
      title: "Leaders' Sensemaking in High-Context Organisations",
      excerpt: 'How leaders in high-context cultures make sense of uncertainty, and what helps them do it well.',
      description:
        'Before leaders can decide what to do about an unfamiliar situation, they first have to make sense of it. This research with the University of Sheffield Management School explores how senior leaders in high-context organisations do that.\n\nIt shows how relationships, trusted networks and the way messages are shared shape understanding. It closes with practical recommendations on coaching, wider networks and delegation.',
      category: 'Research',
      accessLevel: 'public',
      leadGated: true,
      buttonLabel: 'Download the report',
      ...(slidesMedia ? { secondaryFile: slidesMedia, secondaryButtonLabel: 'Download the slides' } : {}),
      published: true,
    },
  })
  log.push('Updated Sensemaking report')
  if (slides) {
    await payload.delete({ collection: 'insights', id: slides.id, overrideAccess: true })
    log.push('Removed standalone slides record (file kept as secondary)')
  }
} else {
  log.push('WARN: Sensemaking report record not found')
}

// --- Marketing Strategy Insights 2025: partner-only, live ---
const marketing = byTitle('Zanga Marketing Strategy Insights 2025')
if (marketing) {
  await payload.update({
    collection: 'insights',
    id: marketing.id,
    overrideAccess: true,
    data: {
      excerpt: 'What HR leaders in Zambia say about coaching, psychometrics and choosing a provider.',
      description:
        'Independent research with senior HR and training leaders from public and private organisations in Zambia, across banking, hospitality, telecoms and healthcare. It explores how they view leadership development, coaching and psychometric tools, how they choose a provider and how they first hear about Zanga.\n\nThe findings are qualitative and based on a small group of respondents, so treat them as guidance rather than statistics.',
      category: 'Insight',
      accessLevel: 'partner-only',
      buttonLabel: 'View the insights',
      sharing: 'For partner reference only. Please do not share outside the portal.',
      published: true,
    },
  })
  log.push('Updated Marketing Strategy 2025 (partner-only)')
} else {
  log.push('WARN: Marketing Strategy 2025 record not found')
}

// --- Franchise -> "What Practitioners Want from Assessment Tools": partner-only ---
const practitioners = byTitle('Franchise Business Insights', 'What Practitioners Want from Assessment Tools')
if (practitioners) {
  await payload.update({
    collection: 'insights',
    id: practitioners.id,
    overrideAccess: true,
    data: {
      title: 'What Practitioners Want from Assessment Tools',
      excerpt: 'What coaches and practitioners value most when adding assessment tools to their work.',
      description:
        'Survey findings from 11 practitioners on what they look for in an assessment partner. Every respondent rated a credible brand and impact on client goals as important, and most valued tools fitted to local context, easy training and a supportive peer community.\n\nIt also shows how they define success: clients who grow, stronger teams and clients who come back.',
      category: 'Insight',
      accessLevel: 'partner-only',
      buttonLabel: 'View the findings',
      sharing: 'For partner reference only.',
      published: true,
    },
  })
  log.push('Updated Practitioners survey (retitled, partner-only)')
} else {
  log.push('WARN: Practitioners/Franchise record not found')
}

// --- Human Capital Insights Report 2026: copy supplied -> publish, email-gated ---
const hcir = byTitle('Human Capital Insights Report 2026')
if (hcir) {
  const hcirDescription = [
    'How do leadership capabilities, cultural context and wider social and economic shifts shape the way people lead and work across Africa?',
    "The Human Capital Insights Report 2026 brings together Zanga's research and analysis of leadership competencies, cultural dimensions and the structural, capability and social shifts affecting the continent.",
    'Drawing on four years of psychometric data from nearly 1,000 Pan-African leaders across multiple sectors and countries, the report examines patterns in leadership capability, cultural influences and workforce development.',
    'It also considers what these findings may mean for organisations, leaders, practitioners and institutions working to strengthen human capital across Africa.',
    'The report is relevant to:',
    'Business Leadership & HR — Understand leadership capability, talent-development priorities and organisational implications.',
    'Leadership Development & Consulting — Bring competency research and cultural context into coaching, development programmes and advisory work.',
    'Workforce Development & Policy — Explore questions around youth capability, demographic change and human-capital priorities.',
    'Investment & Business Analysis — Consider leadership and management capability as part of a broader understanding of organisations and markets.',
    'Research & Academia — Engage with emerging evidence on African leadership, cultural dimensions and workforce trends.',
  ].join('\n\n')

  await payload.update({
    collection: 'insights',
    id: hcir.id,
    overrideAccess: true,
    data: {
      excerpt: "Leadership, culture and Africa's changing workforce.",
      description: hcirDescription,
      category: 'Research',
      accessLevel: 'public',
      leadGated: true,
      buttonLabel: 'Download the Full Report',
      published: true,
    },
  })
  log.push('Published Human Capital Insights Report 2026 (email-gated)')
} else {
  log.push('WARN: Human Capital Insights Report 2026 record not found')
}

console.log('APPLY_INSIGHTS_DONE')
for (const line of log) console.log('  - ' + line)
