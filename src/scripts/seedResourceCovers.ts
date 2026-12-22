/**
 * Generate branded title-cover images for resource documents and set them as
 * each resource's `preview` (replacing any earlier PDF-page preview). Covers
 * carry only the title + category, so they are not sensitive — but they stay in
 * protected-media for consistency and are served via /resources/:id/preview.
 *
 *   npx payload run src/scripts/seedResourceCovers.ts            (generate/replace all)
 *   npx payload run src/scripts/seedResourceCovers.ts cleanup    (remove previews)
 */
import { getPayload } from 'payload'
import config from '@payload-config'
import sharp from 'sharp'

const W = 1200
const H = 600
const PAD = 90

// Section accent colour, by CMS category.
const BG_BY_CATEGORY: Record<string, string> = {
  'About Zanga African Metrics': '#1A1A2E',
  'Assessments & Analytics': '#6a6d2f',
  'Marketing Resources': '#c55e36',
}
const bgFor = (category?: string) => (category && BG_BY_CATEGORY[category]) || '#1A1A2E'

const esc = (s: string) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function wrap(title: string, max: number): string[] {
  const words = title.split(/\s+/)
  const lines: string[] = []
  let line = ''
  for (const w of words) {
    const cand = line ? `${line} ${w}` : w
    if (cand.length > max && line) {
      lines.push(line)
      line = w
    } else line = cand
  }
  if (line) lines.push(line)
  if (lines.length > 4) {
    lines.length = 4
    lines[3] = lines[3].replace(/…*$/, '') + '…'
  }
  return lines
}

function coverSvg(title: string, category: string): string {
  const bg = bgFor(category)
  const lines = wrap(title, 24)
  const size = lines.length >= 4 ? 54 : 66
  const lh = size + 12
  const blockH = lines.length * lh
  let startY = (H - blockH) / 2 + size * 0.8
  if (startY < 210) startY = 210
  const spans = lines
    .map((l, i) => `<tspan x="${PAD}" y="${startY + i * lh}">${esc(l)}</tspan>`)
    .join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="${bg}"/>
  <circle cx="${W - 120}" cy="${H - 40}" r="280" fill="rgba(255,255,255,0.06)"/>
  <circle cx="${W - 60}" cy="140" r="120" fill="rgba(255,255,255,0.05)"/>
  <text x="${PAD}" y="130" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="600" letter-spacing="4" fill="rgba(255,255,255,0.72)">${esc(
    category.toUpperCase(),
  )}</text>
  <text font-family="Arial, Helvetica, sans-serif" font-size="${size}" font-weight="800" fill="#ffffff">${spans}</text>
  <text x="${PAD}" y="${H - 60}" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="700" letter-spacing="8" fill="rgba(255,255,255,0.85)">ZANGA</text>
</svg>`
}

type MediaRef = { id?: string } | string | null | undefined
const refId = (m: MediaRef): string | undefined =>
  typeof m === 'object' && m ? m.id : typeof m === 'string' ? m : undefined

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 60)

const mode = process.argv[2] || 'create'
const payload = await getPayload({ config })

const all = await payload.find({
  collection: 'resources',
  limit: 500,
  depth: 1,
  overrideAccess: true,
})

if (mode === 'cleanup') {
  let removed = 0
  for (const doc of all.docs as unknown as Array<Record<string, unknown>>) {
    const previewId = refId(doc.preview as MediaRef)
    if (!previewId) continue
    await payload.update({
      collection: 'resources',
      id: doc.id as string,
      data: { preview: null },
      overrideAccess: true,
      disableTransaction: true,
    })
    try {
      await payload.delete({ collection: 'protected-media', id: previewId, overrideAccess: true })
    } catch {
      // already gone
    }
    removed++
  }
  console.log(`COVER_CLEANUP_DONE removed=${removed}`)
} else {
  let created = 0
  const failed: string[] = []

  for (const doc of all.docs as unknown as Array<Record<string, unknown>>) {
    const title = (doc.title as string) || '(untitled)'
    const category = (doc.category as string) || ''
    const oldId = refId(doc.preview as MediaRef)

    try {
      const png = await sharp(Buffer.from(coverSvg(title, category))).png().toBuffer()

      const media = await payload.create({
        collection: 'protected-media',
        data: { label: `${title} (cover)` },
        file: {
          data: png,
          mimetype: 'image/png',
          name: `${slugify(title)}-cover.png`,
          size: png.length,
        },
        overrideAccess: true,
        disableTransaction: true,
      })

      await payload.update({
        collection: 'resources',
        id: doc.id as string,
        data: { preview: media.id as string },
        overrideAccess: true,
        disableTransaction: true,
      })

      if (oldId && oldId !== media.id) {
        try {
          await payload.delete({
            collection: 'protected-media',
            id: oldId,
            overrideAccess: true,
          })
        } catch {
          // old preview already gone
        }
      }
      created++
      console.log(`  ✓ ${title}`)
    } catch (e) {
      failed.push(`${title} — ${(e as Error).message}`)
    }
  }

  console.log(`COVER_SEED_DONE created=${created} failed=${failed.length}`)
  for (const f of failed) console.log(`  - ${f}`)
}
