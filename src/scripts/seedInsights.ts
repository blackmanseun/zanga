/**
 * Seed the public Insights library from the client's
 * "Articles, Insights, Thought Leadership" folder.
 *
 *   npx payload run src/scripts/seedInsights.ts create "C:/path/to/Articles, Insights, Thought Leadership"
 *   npx payload run src/scripts/seedInsights.ts cleanup
 *
 * Titles are a best-effort clean-up of the filenames — confirm with the client.
 * Excerpt / category / author / publishedDate are intentionally left blank: the
 * client has not supplied that copy, so it is not fabricated here. Add it in the
 * admin panel (or re-run once provided).
 *
 * Files upload to protected-media (R2); insights themselves are public and served
 * through the open /insights/:id/download route. Idempotent by title.
 */
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { getPayload } from 'payload'
import config from '@payload-config'

type Item = {
  title: string
  /** Path relative to the "Articles, Insights, Thought Leadership" root. */
  file: string
}

const ITEMS: Item[] = [
  {
    title: 'Franchise Business Insights',
    file: 'Franchise Business Insights.pdf',
  },
  {
    title: 'Human Capital Insights Report 2026',
    file: 'Human Capital Insights Report 2026 (HCIR).pdf',
  },
  {
    title: 'Leader Sensemaking in High-Context Organisations',
    file: 'Research on Sensemaking/Updated report - Leader_ sensemaking in high context organisations.pdf',
  },
  {
    title: 'Leader Sensemaking — Presentation Slides',
    file: 'Research on Sensemaking/Zanga Presentation Slides.pptx',
  },
  {
    title: 'Zanga Marketing Strategy Insights 2025',
    file: 'Zanga Marketing Strategy Insights I 2025.pdf',
  },
]

const mode = process.argv[2] || 'create'
const root = process.argv[3]

const TITLES = new Set(ITEMS.map((i) => i.title))

const payload = await getPayload({ config })

if (mode === 'cleanup') {
  const existing = await payload.find({ collection: 'insights', limit: 500, depth: 0, overrideAccess: true })
  let removed = 0
  let mediaRemoved = 0
  for (const doc of existing.docs as { id: string; title?: string; file?: string | { id: string } }[]) {
    if (!doc.title || !TITLES.has(doc.title)) continue
    const fileId = typeof doc.file === 'object' ? doc.file?.id : doc.file
    await payload.delete({ collection: 'insights', id: doc.id, overrideAccess: true })
    removed++
    if (fileId) {
      try {
        await payload.delete({ collection: 'protected-media', id: fileId, overrideAccess: true })
        mediaRemoved++
      } catch {
        // already gone; ignore
      }
    }
  }
  console.log(`CLEANUP_DONE insights=${removed} media=${mediaRemoved}`)
} else {
  if (!root) {
    console.log('MISSING_ROOT — pass the "Articles, Insights, Thought Leadership" folder path as the 3rd argument')
  } else {
    const existing = await payload.find({ collection: 'insights', limit: 500, depth: 0, overrideAccess: true })
    const byTitle = new Map(
      (existing.docs as { id: string; title?: string; file?: string | { id: string } }[]).map(
        (d) => [d.title, d] as const,
      ),
    )

    let created = 0
    let updated = 0
    const missing: string[] = []

    for (const item of ITEMS) {
      const abs = join(root, item.file)
      const existingDoc = byTitle.get(item.title)

      if (existingDoc) {
        const hasFile = !!(typeof existingDoc.file === 'object' ? existingDoc.file?.id : existingDoc.file)
        if (hasFile) {
          // Nothing text-based to refresh (copy is admin-managed); skip.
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
        await payload.update({
          collection: 'insights',
          id: existingDoc.id,
          data: { file: media.id as string },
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
        collection: 'insights',
        data: { title: item.title, file: media.id as string, accessLevel: 'public' },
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
