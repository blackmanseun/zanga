/**
 * Backfill the `sharing` guidance on resources that were seeded without one.
 * Values confirmed with the user. Matches existing wording so the card badge
 * tone and the /share shareable predicate behave consistently.
 *
 *   npx payload run src/scripts/seedResourceSharing.ts
 */
import { getPayload } from 'payload'
import config from '@payload-config'

const SHARING_BY_TITLE: Record<string, string> = {
  'Zanga Prospectus 2025': 'Share with clients.',
  'Zanga Company Brochure': 'Share with clients.',
  'Participant Invitation Email Template': 'Share with participants.',
  'Zanga Competency Framework: Pillars and Competencies': 'Coach only.',
  'Conversation Guide: 360 Feedback': 'Coach only.',
  'Conversation Guide: Individual Report': 'Coach only.',
  'Understanding the 360 Report: Coach Supplementary Resource': 'Coach only.',
  'Coach Guide: 360 Feedback to Manager Report': 'Coach only.',
  'Getting Raters to the Finish Line: Coach Field Guide': 'Coach only.',
  'Master Coach Resource: Debriefing the Individual Report': 'Coach only.',
  'Coach Guidance Note: Individual and 360 Scores': 'Coach only.',
}

const payload = await getPayload({ config })

let updated = 0
const missing: string[] = []

for (const [title, sharing] of Object.entries(SHARING_BY_TITLE)) {
  const found = await payload.find({
    collection: 'resources',
    where: { title: { equals: title } },
    limit: 1,
    overrideAccess: true,
  })
  const doc = found.docs[0] as unknown as Record<string, unknown> | undefined
  if (!doc) {
    missing.push(title)
    continue
  }
  await payload.update({
    collection: 'resources',
    id: doc.id as string,
    data: { sharing },
    overrideAccess: true,
    disableTransaction: true,
  })
  updated++
  console.log(`  \u2713 ${title}  ::  ${sharing}`)
}

console.log(`SHARING_SEED_DONE updated=${updated} missing=${missing.length}`)
for (const m of missing) console.log(`  - not found: ${m}`)
