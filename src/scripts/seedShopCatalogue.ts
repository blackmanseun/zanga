/**
 * Seed the real 2027 Zanga shop catalogue (19 products) from the client's
 * "Product Descriptions and Payment Options" doc. Replaces the placeholder
 * products seeded by seedShopPlaceholders.ts.
 *
 *   npx payload run src/scripts/seedShopPlaceholders.ts cleanup   # remove placeholders first
 *   npx payload run src/scripts/seedShopCatalogue.ts create
 *   npx payload run src/scripts/seedShopCatalogue.ts cleanup       # remove the 17 again
 *
 * Idempotent by title. Three front-door products are public (Competency
 * Assessment with debrief, Certification training, Foundations course); the
 * other sixteen are partner-only, reserved for certified coaches. USD-only at
 * launch (other currencies are shown greyed-out until DPO + local prices are ready).
 * These are services with no downloadable file — fulfilment is manual, driven
 * by the internal order notification. Prerequisites that name a specific product
 * use `requires`; generic ones ("at least one assessment…") use `requiresNote`.
 * Cohort programmes carry `onboarding: true` (needsOnboarding), which sends the
 * buyer the pre-setup checklist + booking email in place of the plain receipt.
 */
import { getPayload } from 'payload'
import config from '@payload-config'

type Category = 'Assessments' | 'Training' | 'Support Services'
type AccessLevel = 'public' | 'partner-only'

type Item = {
  title: string
  category: Category
  priceUSD: number
  cardLine: string
  /** Product-page description, one entry per paragraph (~40 words total). */
  paragraphs: string[]
  /** Titles of prerequisite products (must match a title in this list). */
  requires?: string[]
  /** Free-text prerequisite when it is not a specific product. */
  requiresNote?: string
  /** Shop visibility. Defaults to partner-only; only the public front-door products are 'public'. */
  access?: AccessLevel
  /** Cohort programme: on purchase, sends the onboarding email and shows setup steps. */
  onboarding?: boolean
}

const ITEMS: Item[] = [
  // --- Assessments ---
  {
    title: 'Zanga Leadership Competency Assessment',
    category: 'Assessments',
    priceUSD: 35,
    onboarding: true,
    cardLine: 'See where a leader stands today across 14 competencies, with a report they can act on.',
    paragraphs: [
      "A 25-minute self-assessment built on Zanga's four pillars: Mindset, Relationships, Leadership and Execution.",
      'Each leader gets an instant report showing where they sit on the journey from Knowledge to Skill to Mastery, plus how cultural context shapes the way they lead.',
    ],
  },
  {
    title: 'Zanga Leadership Competency Assessment with debrief',
    category: 'Assessments',
    priceUSD: 85,
    access: 'public',
    cardLine: 'See where you stand today across 14 competencies, with a report you can act on.',
    paragraphs: [
      "A 25-minute self-assessment built on Zanga's four pillars: Mindset, Relationships, Leadership and Execution.",
      'You get an instant report showing where you sit on the journey from Knowledge to Skill to Mastery, plus how cultural context shapes the way you lead.',
    ],
  },
  {
    title: 'Personality Assessment',
    category: 'Assessments',
    onboarding: true,
    priceUSD: 85,
    cardLine: 'Understand how someone prefers to think, communicate and work, before it becomes friction.',
    paragraphs: [
      'An online personality assessment that gives individuals and teams a shared language for behaviour. It shows how a person tends to communicate, decide and respond under pressure.',
      "It's the starting point for the Team Dynamics Map, and an easy first step into the Zanga toolkit.",
    ],
  },
  {
    title: 'Zanga 360 Feedback to Manager Assessment (7 respondents)',
    category: 'Assessments',
    onboarding: true,
    priceUSD: 120,
    cardLine: 'Show a manager how their leadership lands with the people around them.',
    paragraphs: [
      'A 360 assessment that sets a manager’s self-view beside feedback from up to seven colleagues, including peers, direct reports and their own manager. Ratings and comments are grouped by rater type, so feedback stays confidential.',
      'The report highlights strengths, blind spots and development priorities, using the same framework as the Leadership Competency Assessment.',
    ],
  },
  {
    title: 'Team Dynamics Map',
    category: 'Assessments',
    onboarding: true,
    priceUSD: 200,
    cardLine: 'See how your team really works together, and where it gets stuck.',
    paragraphs: [
      "Built from each team member's personality assessment results, the Team Dynamics Map shows the mix of styles in the room, where they complement each other and where friction is likely.",
      'It gives your team a shared language before an offsite, a restructure or a new leader arrives.',
    ],
    requires: ['Personality Assessment'],
  },
  {
    title: '9 Box Grid',
    category: 'Assessments',
    priceUSD: 500,
    cardLine: 'Place every leader on performance and potential, on evidence rather than opinion.',
    paragraphs: [
      'The 9-Box Grid plots your leaders by current performance and future potential, using their competency and 360 results. Your talent review then starts from a consistent evidence base, not from the loudest voice in the room.',
      'Every box points to a clear next step: develop, stretch, retain or redeploy.',
    ],
    requires: [
      'Zanga Leadership Competency Assessment',
      'Zanga 360 Feedback to Manager Assessment (7 respondents)',
    ],
  },
  {
    title: 'Employee Engagement Survey (up to 200 employees)',
    category: 'Assessments',
    onboarding: true,
    priceUSD: 3500,
    cardLine: 'Find out what your people are experiencing before it shows up as resignations.',
    paragraphs: [
      'A full engagement and culture survey for organisations of up to 200 employees. It measures engagement, leadership experience, culture, communication and intent to stay, then turns the results into clear priorities.',
      'Includes survey set-up, analysis, an organisational report and recommendations for action.',
    ],
  },
  {
    title: 'Employee Engagement Survey (above 200 but below 500 employees)',
    category: 'Assessments',
    onboarding: true,
    priceUSD: 5000,
    cardLine: 'Compare how engagement differs across teams, sites and functions, and act where it matters.',
    paragraphs: [
      'A full engagement and culture survey, scaled for organisations of 201 to 499 employees. With a larger workforce, results can be compared across departments, locations and employee groups, so you can see where experiences differ.',
      'Includes set-up, analysis, reporting and priority recommendations.',
    ],
  },
  {
    title: 'Customization for Industry Specificity',
    category: 'Assessments',
    priceUSD: 1500,
    cardLine: "Make the assessment speak your sector's language.",
    paragraphs: [
      'Banking, telecoms, mining and agribusiness each have their own roles, risks and vocabulary.',
      'This add-on tailors assessment and survey content to your industry, so questions feel relevant to your people and results reflect the realities of your sector.',
    ],
    requiresNote: 'At least one Zanga assessment or Employee Engagement Survey to customise.',
  },
  {
    title: 'Setup Fee (Administration, account configuration, on-boarding, & branding)',
    category: 'Assessments',
    priceUSD: 750,
    cardLine: 'Everything needed to get your organisation live on the Zanga platform.',
    paragraphs: [
      'A one-time fee for new organisational accounts. We configure your account, set up your programme and participant lists, apply your branding to communications and walk your team through the process.',
      'That means your first assessment launches cleanly and on schedule.',
    ],
    requiresNote: 'A first Zanga assessment or Employee Engagement Survey for your organisation.',
  },
  {
    title: 'White label branding',
    category: 'Assessments',
    priceUSD: 1200,
    cardLine: 'Deliver Zanga insights under your own brand.',
    paragraphs: [
      'For coaches, consultancies and organisations that want the tools to carry their name.',
      "Reports and participant communications are presented under your brand, while Zanga's methodology and platform work in the background. It means one seamless client experience, owned by you.",
    ],
    requiresNote: 'At least one Zanga assessment or Employee Engagement Survey to deliver under your brand.',
  },
  {
    title: 'Heat Map with Succession Potential',
    category: 'Assessments',
    priceUSD: 200,
    cardLine: "Know which critical roles have cover, and which don't, before someone resigns.",
    paragraphs: [
      'A board-ready view of succession readiness across your leadership pipeline.',
      'Built from competency and 360 results, the Heat Map shows who is ready now, who is ready soon and where gaps sit. Succession planning moves from a worry to a named list.',
    ],
    requires: [
      'Zanga Leadership Competency Assessment',
      'Zanga 360 Feedback to Manager Assessment (7 respondents)',
    ],
  },
  // --- Training ---
  {
    title: 'Certification training (Zanga 2.0), min. 5, max. 20',
    category: 'Training',
    onboarding: true,
    priceUSD: 980,
    access: 'public',
    cardLine: 'Become a certified Zanga practitioner and bring validated assessment into your client work.',
    paragraphs: [
      'Certification training for coaches, consultants and HR professionals, run in cohorts of 5 to 20.',
      "You'll learn the Zanga Leadership Competency Framework, the cultural dimensions and how to interpret and debrief Zanga reports.",
      'Certified practitioners gain access to the tools, coach resources and the Zanga partner network.',
    ],
  },
  {
    title: 'Masterclasses (120 mins) max. 20',
    category: 'Training',
    onboarding: true,
    priceUSD: 600,
    cardLine: 'Two focused hours on a leadership challenge your team is facing right now.',
    paragraphs: [
      'A live, facilitated 120-minute session for up to 20 participants.',
      'Each masterclass takes one practical leadership topic and works through it with real examples from African and other high-context workplaces.',
      'Participants leave with tools they can apply the next working day.',
    ],
  },
  {
    title: 'E-Learning platform access',
    category: 'Training',
    onboarding: true,
    priceUSD: 150,
    cardLine: 'Leadership development your people can take at their own pace, wherever they are.',
    paragraphs: [
      "Self-paced access to Zanga's e-learning courses, built from our most popular live programmes.",
      'Learners can fit development around their work, revisit material when they need it and build skills that line up with the Zanga competency framework.',
    ],
  },
  {
    title: 'Foundations for Effective Leadership Course',
    category: 'Training',
    priceUSD: 150,
    access: 'public',
    cardLine: 'Build the everyday habits of effective leadership, at your own pace and on any device.',
    paragraphs: [
      'A self-paced online course for people who want to lead well where relationships, context and unspoken cues shape results as much as policies and targets. It builds two kinds of mastery: managing yourself, and reading and adapting to the context around you.',
      "The course follows Zanga's four pillars: Mindset, Relationships, Leadership and Execution. Short lessons, practical exercises and quizzes help turn what you learn into habits you use at work.",
      'Most learners finish in about four weeks, with three months of access and a certificate of completion. The course does not include assessments or live sessions.',
    ],
  },
  // --- Support Services ---
  {
    title: 'Support Services - Basic',
    category: 'Support Services',
    priceUSD: 100,
    cardLine: 'Help on hand for participants while your assessment is live.',
    paragraphs: [
      'Basic support covers the essentials. Participants and administrators can reach the Zanga helpdesk by email or WhatsApp with access, login and platform questions, and we respond within one working day.',
    ],
  },
  {
    title: 'Support Services - Standard',
    category: 'Support Services',
    priceUSD: 150,
    cardLine: 'Hands-on help to get more of your people across the finish line.',
    paragraphs: [
      'Everything in Basic, plus active completion support. We track who has started and finished, send follow-up reminders and give your programme lead regular progress updates, so completion rates stay on target.',
    ],
  },
  {
    title: 'Support Services - Premium',
    category: 'Support Services',
    priceUSD: 200,
    cardLine: 'A dedicated Zanga contact from launch to final report.',
    paragraphs: [
      'Everything in Standard, plus a named support lead for your programme. They coordinate the timeline with your team, handle escalations personally and manage report delivery, so you have one person to call from start to finish.',
    ],
  },
]

const TITLES = new Set(ITEMS.map((i) => i.title))

// Minimal Lexical value with one paragraph per entry; typed loosely (seed script).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const lexical = (paragraphs: string[]): any => ({
  root: {
    type: 'root',
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    children: paragraphs.map((text) => ({
      type: 'paragraph',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      children: [{ type: 'text', text, format: 0, version: 1, detail: 0, mode: 'normal', style: '' }],
    })),
  },
})

const mode = process.argv[2] || 'create'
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
  const existing = await payload.find({ collection: 'products', limit: 500, overrideAccess: true })
  const byTitle = new Map(
    (existing.docs as { id: string; title?: string }[]).map((d) => [d.title, d.id] as const),
  )

  let created = 0
  let updated = 0

  // Pass 1: upsert every product WITHOUT requires, so all ids exist to link to.
  for (const item of ITEMS) {
    const data = {
      title: item.title,
      cardLine: item.cardLine,
      description: lexical(item.paragraphs),
      accessLevel: item.access ?? ('partner-only' as const),
      category: item.category,
      needsOnboarding: item.onboarding ?? false,
      prices: [{ currency: 'USD' as const, amount: item.priceUSD }],
      requiresNote: item.requiresNote,
      active: true,
    }
    const id = byTitle.get(item.title)
    if (id) {
      await payload.update({ collection: 'products', id, data, overrideAccess: true })
      updated++
    } else {
      const doc = await payload.create({ collection: 'products', data, overrideAccess: true })
      byTitle.set(item.title, (doc as { id: string }).id)
      created++
    }
  }

  // Pass 2: set prerequisite relationships now that every id is known.
  let linked = 0
  const missing: string[] = []
  for (const item of ITEMS) {
    if (!item.requires?.length) continue
    const id = byTitle.get(item.title)
    if (!id) continue
    const requireIds: string[] = []
    for (const reqTitle of item.requires) {
      const reqId = byTitle.get(reqTitle)
      if (reqId) requireIds.push(reqId)
      else missing.push(`${item.title} -> ${reqTitle}`)
    }
    await payload.update({
      collection: 'products',
      id,
      data: { requires: requireIds },
      overrideAccess: true,
    })
    linked++
  }

  console.log(`SEED_DONE created=${created} updated=${updated} linked=${linked} (of ${ITEMS.length})`)
  if (missing.length) {
    console.log(`MISSING_PREREQUISITES (${missing.length}):`)
    for (const m of missing) console.log(`  - ${m}`)
  }
}
