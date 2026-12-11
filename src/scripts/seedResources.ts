/**
 * Seed the Business Partner Portal resource library from the client's catalogue.
 *
 * 29 file-backed resources, all partner-only, grouped into three sections. Copy
 * (title / description / sharing) is transcribed verbatim from the client's
 * "Zanga Microsite Content" document; each description folds in its
 * "Use this when…" line. Source files come from the extracted
 * "Business Partner Portal Resources" folder — pass its path as an argument so
 * the 300 MB stays out of the repo.
 *
 *   npx payload run src/scripts/seedResources.ts create "C:/path/to/Business Partner Portal Resources"
 *   npx payload run src/scripts/seedResources.ts cleanup
 *
 * create   uploads each PDF to protected-media, then creates/updates the
 *          resource that references it. Idempotent by title: re-running refreshes
 *          text fields and only re-uploads a file when the resource has none.
 * cleanup  deletes only the resources whose title matches the manifest below,
 *          and the protected-media file each one references.
 *
 * Skipped by design: the YouTube onboarding playlist (needs a link-only schema,
 * deferred), the two duplicate PDFs, and desktop.ini.
 */
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { getPayload } from 'payload'
import config from '@payload-config'

type Section =
  | 'About Zanga African Metrics'
  | 'Assessments & Analytics'
  | 'Marketing Resources'

type Item = {
  title: string
  description: string
  sharing?: string
  category: Section
  /** Path relative to the "Business Partner Portal Resources" root. */
  file: string
}

/** description body + the docx "Use this when…" line, folded into one field. */
const d = (body: string, useWhen: string) => `${body}\n\nUse this when: ${useWhen}`

const ITEMS: Item[] = [
  // ── About Zanga African Metrics ──────────────────────────────────────────
  {
    title: 'Zanga Company Brochure',
    category: 'About Zanga African Metrics',
    description: d(
      'An introduction to Zanga as a people and stakeholder intelligence company. It explains what Zanga does, who it is built for, how it works and why cultural context changes what people data means. It also introduces the four products (Pulse, Fit, Voice and Diligence), alongside reporting, research, partnerships, clients and the team.',
      'a client wants to understand Zanga before they decide, or you need a clear introduction to share.',
    ),
    file: 'About Zanga African Metrics/Zanga Company Brochure.pdf',
  },
  {
    title: 'Zanga Prospectus 2025',
    category: 'About Zanga African Metrics',
    description: d(
      'A shorter overview of what Zanga offers coaches and partners. It covers the main assessments and reports, from the Self-Assessment and 360 to the 9-Box Grid, Succession Heat Map and Engagement Survey, with feedback from clients and partners.',
      'you want a quick refresher on the full range, or a simple introduction to share with a new contact.',
    ),
    file: 'About Zanga African Metrics/Zanga Prospectus 2025.pdf',
  },
  {
    title: 'Data Protection Policy',
    category: 'About Zanga African Metrics',
    sharing: 'Share with clients.',
    description: d(
      "Explains how Zanga collects, uses and protects personal data from assessments and payments. It sets out how we follow the EU GDPR, UK GDPR and Zambia's Data Protection Act 2021, and confirms that assessment data is never used for marketing without consent.",
      "a client's HR, legal or procurement team asks how employee data will be handled.",
    ),
    file: 'About Zanga African Metrics/Data Protection Policy.pdf',
  },

  // ── Assessments & Analytics ──────────────────────────────────────────────
  {
    title: 'Certified Coaches Toolkit',
    category: 'Assessments & Analytics',
    sharing: 'Coach only. Confidential, not for circulation.',
    description: d(
      'The reference pack from your certification. It covers how Zanga works, the Leadership Competency Framework, the cultural dimensions, the role of psychometrics in leadership development, how to read the reports and the Zanga feedback model, which follows ICF competencies.',
      'you want to refresh the fundamentals before early client work, or ahead of recertification.',
    ),
    file: 'Assessments and Analytics/Start here - Shared Foundations/Zanga CertifiedCoachesToolkit_Materials_Oct2024 (1) (1).pdf',
  },
  {
    title: 'Zanga Competency Framework: Pillars and Competencies',
    category: 'Assessments & Analytics',
    description: d(
      'A two-page summary of what both assessments measure: four pillars (Mindset, Relationships, Leadership and Execution) and the 14 competencies within them. Each competency is defined in a single line.',
      'you need a quick reference during a debrief, or want to show a client what is being measured.',
    ),
    file: 'Assessments and Analytics/Start here - Shared Foundations/Zanga Competency Framework Pillars and Competencies.pdf',
  },
  {
    title: 'Coach Guidance Note: Individual and 360 Scores',
    category: 'Assessments & Analytics',
    description: d(
      'Individual reports use a 1 to 10 scale and the 360 uses 1 to 4, so the two are not directly comparable. This note explains the difference simply: the individual score reflects depth of capability, while the 360 reflects how consistently others see it. It includes a debrief script, coaching prompts and answers to common client questions.',
      'a client has both reports and asks why the numbers look different.',
    ),
    file: 'Assessments and Analytics/Start here - Shared Foundations/Zanga_360_Individual_Coach_Guidance_Note_260126 (1).pdf',
  },
  {
    title: 'Participant Invitation Email Template',
    category: 'Assessments & Analytics',
    description: d(
      "A ready-to-use invitation for participants. It covers the registration link, how long the questionnaire takes, the two-week completion window, the instant report and how to contact Zanga support. Add the participant's name, programme and end date before sending.",
      "you are launching the assessment with a client's leaders.",
    ),
    file: 'Assessments and Analytics/Leadership Competency Assessment Support/Setting up/Invitation Template for Self-Assessment Questionnaire.pdf',
  },
  {
    title: 'Master Coach Resource: Debriefing the Individual Report',
    category: 'Assessments & Analytics',
    description: d(
      'Our most complete guide to the individual debrief. It revisits the thinking behind the Zanga model, then guides you through preparation, the debrief itself, pacing and difficult moments. It ends with common questions and a bank of coaching questions.',
      'you are preparing for an individual debrief, especially your first few.',
    ),
    file: 'Assessments and Analytics/Leadership Competency Assessment Support/Debrief Toolkit/Comprehensive Coach Resource Debriefing Individual Leadership Profile Report (Aug26).pdf',
  },
  {
    title: 'Conversation Guide: Individual Report',
    category: 'Assessments & Analytics',
    description: d(
      "A structured guide to the debrief conversation, designed to sit beside the client's report. It helps you open the session well, discuss strengths and development areas, and agree clear next steps.",
      'you want a simple structure to follow during the session.',
    ),
    file: 'Assessments and Analytics/Leadership Competency Assessment Support/Debrief Toolkit/7. Conversation Guide - Individual Report (1).pdf',
  },
  {
    title: 'Client Onboarding FAQ',
    category: 'Assessments & Analytics',
    sharing: 'Share with clients.',
    description: d(
      'Answers to the questions clients usually ask before a 360 begins: who sends rater links, how long raters have (usually four to six weeks), what happens after payment, how reminders work, whether raters can be changed and how confidentiality is protected.',
      'you are onboarding a new client, or their HR lead wants the process in writing.',
    ),
    file: 'Assessments and Analytics/Zanga 360 Support Resources/Deploying a 360 Assessment/Client Onboarding_FAQ.pdf',
  },
  {
    title: 'Getting Raters to the Finish Line: Coach Field Guide',
    category: 'Assessments & Analytics',
    description: d(
      'A practical guide to helping raters complete their feedback. It suggests a healthy completion target of 70 to 90%, explains where rater panels usually drop off and offers simple steps for before, during and after launch.',
      'you are planning a launch, or completion is slower than expected.',
    ),
    file: 'Assessments and Analytics/Zanga 360 Support Resources/Deploying a 360 Assessment/How to Encourage Rater Completion_Coach Guide.pdf',
  },
  {
    title: 'Coach Guide: 360 Feedback to Manager Report',
    category: 'Assessments & Analytics',
    description: d(
      'A step-by-step guide to reviewing the 360 report with a client. It covers how to prepare, how to set the purpose and confidentiality of the session, and how to work through the overall results, strengths, development priorities and cultural dimensions.',
      'you are preparing a 360 debrief and want a clear session structure.',
    ),
    file: 'Assessments and Analytics/Zanga 360 Support Resources/Debrief Toolkit/ZAM Coach Guide 360 Report.pdf',
  },
  {
    title: 'Understanding the 360 Report: Coach Supplementary Resource',
    category: 'Assessments & Analytics',
    description: d(
      'Background on how the Zanga 360 Feedback to Manager works. It explains multi-rater feedback, the structure of the report, the 1 to 4 rating scale and written comments, and how to turn results into goals. It also covers how to support managers through difficult feedback.',
      'you are new to the Zanga 360 Feedback to Manager, or a client asks how the report was built.',
    ),
    file: 'Assessments and Analytics/Zanga 360 Support Resources/Debrief Toolkit/Zanga African Metrics - 360 supplementaryresource)NKVBFINAL (2).pdf',
  },
  {
    title: 'Conversation Guide: 360 Feedback',
    category: 'Assessments & Analytics',
    description: d(
      "A structured guide to the 360 debrief conversation, designed to sit beside the client's report. It helps you discuss differences between the manager's view and their raters' views, and between rater groups, then agree clear next steps.",
      'you want a simple structure to follow during the session.',
    ),
    file: 'Assessments and Analytics/Zanga 360 Support Resources/Debrief Toolkit/6. Conversation Guide - 360 Feedback.pdf',
  },
  {
    title: 'How to Complete Your Assessment: Video Guides',
    category: 'Assessments & Analytics',
    sharing: 'Share with participants and raters.',
    description: d(
      'Short video guides to the Zanga platform, in English and French. There is one for the self-assessment, and one each for raters and subjects in the 360.',
      'a participant or rater needs help getting started, or you want to reduce questions before launch.',
    ),
    file: 'Assessments and Analytics/Participant Resources/Zanga_Assessment_Video_Guides.pdf',
  },
  {
    title: 'Understanding Your Scores',
    category: 'Assessments & Analytics',
    sharing: 'Share with participants.',
    description: d(
      'Explains what the 1 to 10 scores in the individual report mean, how they relate to the Knowledge, Skill and Mastery bands, and what each of the four pillars covers. The 360 uses a different 1 to 4 scale, which is explained in the 360 report.',
      'you send participants their individual report, ideally before the debrief.',
    ),
    file: 'Assessments and Analytics/Participant Resources/Zanga Understanding Your Scores -  20-07-2023 (1).pdf',
  },
  {
    title: 'Understanding the Zanga Cultural Dimensions',
    category: 'Assessments & Analytics',
    sharing: 'Share with participants.',
    description: d(
      'Leadership is shaped by more than individual capability. This guide explains how culture and context influence the way people lead, the difference between high- and low-context cultures, and what each of the five cultural dimensions in the report means: Belief, Community, Loyalty, Respect and Pride.',
      'a participant wants to understand the cultural section of their report.',
    ),
    file: 'Assessments and Analytics/Participant Resources/Zanga African Metrics - Cultural dimensions_updateNKVBFINAL.pdf',
  },
  {
    title: 'Development Worksheet',
    category: 'Assessments & Analytics',
    sharing: 'Share with participants.',
    description: d(
      'A one-page worksheet that helps participants turn insight into action. They note the areas they will work on, why these matter, what progress will look like and when they aim to get there.',
      'you are closing a debrief and want the leader to take ownership of their next steps.',
    ),
    file: 'Assessments and Analytics/Participant Resources/Zanga Worksheet -  20-07-2023 (1).pdf',
  },

  // ── Marketing Resources ──────────────────────────────────────────────────
  {
    title: 'Pipeline: Talent Review Bundle',
    category: 'Marketing Resources',
    sharing: 'Client-facing.',
    description: d(
      '"Five critical seats. How many have a named successor today?" For organisations that want to plan succession before a key person leaves. It brings together the Leadership Competency Assessment, the Zanga 360, the 9-Box Grid and the Succession Heat Map.',
      'a client is concerned about succession or the loss of key people.',
    ),
    file: 'Marketing Resources/One Page Product Briefs/ZANGA-Pager-1 (Pipeline).pdf',
  },
  {
    title: 'Visibility: Leadership Visibility Bundle',
    category: 'Marketing Resources',
    sharing: 'Client-facing.',
    description: d(
      '"If your board asked you to name your top 10% tomorrow, how long would it take?" For organisations that want a clear, consistent view of their strongest leaders. It sets one baseline across the leadership group, using the Competency Assessment, the 360 feedback to manager for senior roles and organisational dashboards.',
      'a client wants evidence behind how they identify their top talent.',
    ),
    file: 'Marketing Resources/One Page Product Briefs/ZANGA-Pager-2 (Visibility).pdf',
  },
  {
    title: 'Engagement: Engagement and Action Bundle',
    category: 'Marketing Resources',
    sharing: 'Client-facing.',
    description: d(
      '"Of the people who resigned last year, how many did you see coming?" For organisations that want to understand why people leave, before they go. It sets up an annual engagement survey, quarterly pulse surveys and sentiment dashboards.',
      'a client is concerned about unexpected resignations or low morale.',
    ),
    file: 'Marketing Resources/One Page Product Briefs/ZANGA-Pager-3 (Engagement).pdf',
  },
  {
    title: 'Fairness: Defensible Decisions Bundle',
    category: 'Marketing Resources',
    sharing: 'Client-facing.',
    description: d(
      '"Same band, different managers. Do people get measured the same way?" For organisations that want promotion and appointment decisions to be fair, consistent and evidence-based. It uses the Competency Assessment as a common standard, the 360 feedback to manager for senior appointments, candidate and role fit, and comparative reporting.',
      'a client wants more consistency in how promotions and appointments are decided.',
    ),
    file: 'Marketing Resources/One Page Product Briefs/ZANGA-Pager-4 (Fairness).pdf',
  },
  {
    title: 'Capability: Leadership Development Bundle',
    category: 'Marketing Resources',
    sharing: 'Client-facing.',
    description: d(
      '"You found the people gaps. How many have you closed?" For organisations that want to know whether development is making a difference. It starts with a 360 feedback to manager baseline, adds a targeted programme, then repeats the 360 to show progress.',
      'a client wants to see the impact of their learning and development investment.',
    ),
    file: 'Marketing Resources/One Page Product Briefs/ZANGA-Pager-5 (Capability).pdf',
  },
  {
    title: 'Coach and Business Partner Programme',
    category: 'Marketing Resources',
    sharing: 'Share with prospective partners, not clients.',
    description: d(
      'An overview of what Zanga certification offers a practitioner: assessment tools, practice resources, co-branded or white-label reports, ongoing development and a partner community. It also shows the investment for certification and white-label branding.',
      'you are introducing a fellow coach or consultancy to the programme.',
    ),
    file: 'Marketing Resources/One Page Product Briefs/ZANGA Coaches One-pager.pdf',
  },
  {
    title: 'Sample Leadership Competency Assessment Report',
    category: 'Marketing Resources',
    sharing: 'Share with clients.',
    description: d(
      'A complete individual report for a sample participant. It shows the overall results, scores for each pillar and competency, strengths, development priorities and cultural dimensions, so a client can see what their leaders will receive.',
      'a client wants to see the report before they decide.',
    ),
    file: 'Marketing Resources/Sample Reports/Zanga Report - Sample April.pdf',
  },
  {
    title: 'Sample Zanga 360 Report',
    category: 'Marketing Resources',
    sharing: 'Share with clients.',
    description: d(
      'A complete 360 feedback to manager report for a sample manager. It shows self and rater-group scores side by side, along with strengths, development priorities, written comments and cultural dimensions.',
      'a client wants to see how 360 feedback is presented and how confidentiality is protected.',
    ),
    file: 'Marketing Resources/Sample Reports/Zanga 360 Report - Sample.pdf',
  },
  {
    title: 'Coaches Pitch Deck',
    category: 'Marketing Resources',
    sharing: 'Share with prospective partners, not clients.',
    description: d(
      'A presentation of the Zanga Coach and Partner Programme for coaches and practitioners considering a partnership. It explains how assessment-led insight can strengthen coaching work, and why cultural context matters. It also covers what the programme includes and the support that continues after onboarding.',
      'you are introducing a fellow coach, consultancy or practitioner to the programme, or presenting at a partner event.',
    ),
    file: 'Marketing Resources/Selling Tools/ZANGA COACHES PITCH DECK.pdf',
  },
  {
    title: 'Zanga in Practice: Case Studies',
    category: 'Marketing Resources',
    sharing: 'Check with Zanga before sharing any case study outside a live proposal.',
    description: d(
      "Examples of Zanga's work with organisations across Africa, showing the challenge each client faced, how Zanga supported them and what changed.",
      'a client would like to see examples from an organisation like theirs.',
    ),
    file: 'Marketing Resources/Selling Tools/Zanga in Practice (Case Studies).pdf',
  },
  {
    title: 'Zanga Solutions Rate Card',
    category: 'Marketing Resources',
    sharing: 'Coach reference only. Use it to prepare your quote rather than sending it to clients.',
    description: d(
      'Indicative US dollar pricing for corporate and institutional clients across four areas: Identify (leadership and psychometric assessments), Understand (engagement surveys), Develop (training and coaching) and Integrate (enterprise programmes). It also explains what affects the price of tailored work and which solution suits which need.',
      'you are scoping or quoting an engagement.',
    ),
    file: 'Marketing Resources/Selling Tools/Zanga Solutions Rate Card.pdf',
  },
]

const mode = process.argv[2] || 'create'
const root = process.argv[3]

const TITLES = new Set(ITEMS.map((i) => i.title))

const payload = await getPayload({ config })

if (mode === 'cleanup') {
  const existing = await payload.find({ collection: 'resources', limit: 500, depth: 0, overrideAccess: true })
  let removed = 0
  let mediaRemoved = 0
  for (const doc of existing.docs as { id: string; title?: string; file?: string | { id: string } }[]) {
    if (!doc.title || !TITLES.has(doc.title)) continue
    const fileId = typeof doc.file === 'object' ? doc.file?.id : doc.file
    await payload.delete({ collection: 'resources', id: doc.id, overrideAccess: true })
    removed++
    if (fileId) {
      try {
        await payload.delete({ collection: 'protected-media', id: fileId, overrideAccess: true })
        mediaRemoved++
      } catch {
        // file may already be gone; ignore
      }
    }
  }
  console.log(`CLEANUP_DONE resources=${removed} media=${mediaRemoved}`)
} else {
  if (!root) {
    console.log('MISSING_ROOT — pass the "Business Partner Portal Resources" folder path as the 3rd argument')
  } else {
    const existing = await payload.find({ collection: 'resources', limit: 500, depth: 0, overrideAccess: true })
    const byTitle = new Map(
      (existing.docs as { id: string; title?: string; file?: string | { id: string } }[]).map(
        (d) => [d.title, d] as const,
      ),
    )

    let created = 0
    let updated = 0
    const missing: string[] = []
    const publishedAt = new Date().toISOString()

    for (const item of ITEMS) {
      const abs = join(root, item.file)
      const existingDoc = byTitle.get(item.title)

      if (existingDoc) {
        // Refresh text fields; re-upload a file only if this resource has none.
        const hasFile = !!(typeof existingDoc.file === 'object' ? existingDoc.file?.id : existingDoc.file)
        let fileId: string | undefined
        if (!hasFile) {
          if (!existsSync(abs)) {
            missing.push(item.file)
            continue
          }
          const media = await payload.create({
            collection: 'protected-media',
            filePath: abs,
            data: { label: item.title },
            overrideAccess: true,
          })
          fileId = media.id as string
        }
        await payload.update({
          collection: 'resources',
          id: existingDoc.id,
          data: {
            description: item.description,
            sharing: item.sharing,
            accessLevel: 'partner-only',
            category: item.category,
            ...(fileId ? { file: fileId } : {}),
          },
          overrideAccess: true,
        })
        updated++
        continue
      }

      if (!existsSync(abs)) {
        missing.push(item.file)
        continue
      }
      const media = await payload.create({
        collection: 'protected-media',
        filePath: abs,
        data: { label: item.title },
        overrideAccess: true,
      })
      await payload.create({
        collection: 'resources',
        data: {
          title: item.title,
          description: item.description,
          sharing: item.sharing,
          accessLevel: 'partner-only',
          category: item.category,
          file: media.id as string,
          publishedAt,
        },
        overrideAccess: true,
      })
      created++
    }

    console.log(`SEED_DONE created=${created} updated=${updated} (of ${ITEMS.length})`)
    if (missing.length) {
      console.log(`MISSING_FILES (${missing.length}):`)
      for (const m of missing) console.log(`  - ${m}`)
    }
  }
}
