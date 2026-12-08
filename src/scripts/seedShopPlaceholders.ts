/**
 * Seed placeholder shop products so the /shop UI can be previewed, or remove them.
 * All reference the newest protected-media file (preview only — checkout is Step 5).
 *
 *   npx payload run src/scripts/seedShopPlaceholders.ts create
 *   npx payload run src/scripts/seedShopPlaceholders.ts cleanup
 *
 * cleanup deletes only products whose title matches the placeholder set below.
 */
import { getPayload } from 'payload'
import config from '@payload-config'

const mode = process.argv[2] || 'create'

type Cur = 'ZMW' | 'USD' | 'AED' | 'UGX' | 'KES' | 'GBP' | 'EUR'
type Price = { currency: Cur; amount: number }
type Category = 'Reports & Research' | 'Toolkits' | 'Templates' | 'Guides & Playbooks' | 'Assessments'
type Placeholder = {
  title: string
  body: string
  accessLevel: 'public' | 'partner-only'
  category: Category
  prices: Price[]
}

const PLACEHOLDERS: Placeholder[] = [
  {
    title: 'The African Leadership Benchmark Report 2026',
    body: 'Data-rich benchmarks on leadership capability across African markets — competencies, gaps, and sector comparisons drawn from thousands of assessments.',
    accessLevel: 'public',
    category: 'Reports & Research',
    prices: [{ currency: 'ZMW', amount: 3900 }, { currency: 'USD', amount: 149 }, { currency: 'GBP', amount: 119 }, { currency: 'EUR', amount: 139 }],
  },
  {
    title: 'HR Policy Toolkit for Growing Teams',
    body: 'Ready-to-adapt templates for contracts, leave, performance, and conduct — everything a scaling organisation needs to put solid people policies in place.',
    accessLevel: 'public',
    category: 'Toolkits',
    prices: [{ currency: 'ZMW', amount: 1200 }, { currency: 'USD', amount: 49 }, { currency: 'KES', amount: 6500 }],
  },
  {
    title: '360° Feedback Facilitator Guide',
    body: 'A step-by-step playbook for running credible 360° feedback cycles — briefing, collection, debrief scripts, and turning results into development plans.',
    accessLevel: 'public',
    category: 'Guides & Playbooks',
    prices: [{ currency: 'ZMW', amount: 950 }, { currency: 'USD', amount: 39 }, { currency: 'GBP', amount: 32 }],
  },
  {
    title: 'Executive Onboarding Playbook',
    body: 'Structure a new executive’s first 90 days: stakeholder maps, 30/60/90 milestones, and early-win frameworks that shorten time-to-impact.',
    accessLevel: 'public',
    category: 'Guides & Playbooks',
    prices: [{ currency: 'ZMW', amount: 1800 }, { currency: 'USD', amount: 69 }, { currency: 'EUR', amount: 65 }, { currency: 'AED', amount: 255 }],
  },
  {
    title: 'Employee Engagement Survey Template Pack',
    body: 'Validated question banks and reporting templates to run engagement surveys in-house, with benchmarks for interpreting your scores.',
    accessLevel: 'public',
    category: 'Templates',
    prices: [{ currency: 'ZMW', amount: 1500 }, { currency: 'USD', amount: 59 }, { currency: 'UGX', amount: 220000 }],
  },
  {
    title: 'Succession Planning Workbook',
    body: 'Identify critical roles, assess bench strength, and build credible succession pipelines — worksheets, risk heat-maps, and review cadences included.',
    accessLevel: 'partner-only',
    category: 'Toolkits',
    prices: [{ currency: 'ZMW', amount: 2200 }, { currency: 'USD', amount: 89 }, { currency: 'GBP', amount: 72 }],
  },
  {
    title: 'Culture Diagnostic Toolkit',
    body: 'Diagnose the gap between your stated values and lived culture, with a facilitation kit for turning the findings into a practical action plan.',
    accessLevel: 'partner-only',
    category: 'Toolkits',
    prices: [{ currency: 'ZMW', amount: 2800 }, { currency: 'USD', amount: 109 }],
  },
  {
    title: 'Investment Due-Diligence Leadership Checklist',
    body: 'Assess founder and management-team risk before you invest — a structured checklist and scoring rubric for leadership due diligence.',
    accessLevel: 'public',
    category: 'Assessments',
    prices: [{ currency: 'USD', amount: 79 }, { currency: 'GBP', amount: 65 }, { currency: 'EUR', amount: 72 }],
  },
]

const TITLES = new Set(PLACEHOLDERS.map((p) => p.title))

// Minimal Lexical value; typed loosely as this is a dev-only seed script.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const lexical = (text: string): any => ({
  root: {
    type: 'root', format: '', indent: 0, version: 1, direction: 'ltr',
    children: [{
      type: 'paragraph', format: '', indent: 0, version: 1, direction: 'ltr',
      children: [{ type: 'text', text, format: 0, version: 1, detail: 0, mode: 'normal', style: '' }],
    }],
  },
})

const payload = await getPayload({ config })

if (mode === 'cleanup') {
  const existing = await payload.find({ collection: 'products', limit: 500, overrideAccess: true })
  let removed = 0
  for (const doc of existing.docs as { id: string; title?: string }[]) {
    if (doc.title && TITLES.has(doc.title)) {
      await payload.delete({ collection: 'products', id: doc.id, overrideAccess: true })
      removed++
    }
  }
  console.log(`CLEANUP_DONE removed=${removed}`)
} else {
  const media = await payload.find({ collection: 'protected-media', sort: '-createdAt', limit: 1, overrideAccess: true })
  const mediaId = (media.docs[0] as { id?: string } | undefined)?.id
  if (!mediaId) {
    console.log('NO_MEDIA — upload a Protected Media file first')
  } else {
    const existing = await payload.find({ collection: 'products', limit: 500, overrideAccess: true })
    const byTitle = new Map(
      (existing.docs as { id: string; title?: string }[]).map((d) => [d.title, d.id] as const),
    )
    let created = 0
    let updated = 0
    for (const p of PLACEHOLDERS) {
      const id = byTitle.get(p.title)
      if (id) {
        // Keep existing placeholders in sync (backfills category on earlier seeds).
        await payload.update({
          collection: 'products',
          id,
          data: { accessLevel: p.accessLevel, category: p.category, prices: p.prices },
          overrideAccess: true,
        })
        updated++
        continue
      }
      await payload.create({
        collection: 'products',
        data: { title: p.title, description: lexical(p.body), accessLevel: p.accessLevel, category: p.category, prices: p.prices, file: mediaId, active: true },
        overrideAccess: true,
      })
      created++
    }
    console.log(`SEED_DONE created=${created} updated=${updated} (of ${PLACEHOLDERS.length})`)
  }
}
