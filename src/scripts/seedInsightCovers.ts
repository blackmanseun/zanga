/**
 * Generate branded title-cover images for insights that don't have one, and set
 * them as the insight's `image`. Mirrors the shop product covers, storing to the
 * PUBLIC media collection (Cloudinary) since insight covers are shown to guests.
 *
 * Safe by design:
 *  - Skips any insight that already has an image, so it NEVER overwrites an image
 *    an admin uploaded (run it any time; it only fills the gaps).
 *  - Uploads with a unique, random filename so it can never clobber an existing
 *    Cloudinary asset.
 *
 *   npx payload run src/scripts/seedInsightCovers.ts          (fill missing covers)
 *   npx payload run src/scripts/seedInsightCovers.ts force     (regenerate ALL — overwrites)
 */
import { randomBytes } from 'node:crypto'
import { getPayload } from 'payload'
import config from '@payload-config'
import sharp from 'sharp'

const W = 1200
const H = 600
const PAD = 90

// Brand accent per insight category (case-insensitive). Anything else uses the
// deep navy default, so new categories still look intentional.
const BG_BY_CATEGORY: Record<string, string> = {
  research: '#1A1A2E',
  insight: '#c55e36',
  report: '#6a6d2f',
}
const bgFor = (category?: string) =>
  (category && BG_BY_CATEGORY[category.trim().toLowerCase()]) || '#1A1A2E'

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
  const label = category || 'Zanga Insights'
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="${bg}"/>
  <circle cx="${W - 120}" cy="${H - 40}" r="280" fill="rgba(255,255,255,0.06)"/>
  <circle cx="${W - 60}" cy="140" r="120" fill="rgba(255,255,255,0.05)"/>
  <text x="${PAD}" y="130" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="600" letter-spacing="4" fill="rgba(255,255,255,0.72)">${esc(
    label.toUpperCase(),
  )}</text>
  <text font-family="Arial, Helvetica, sans-serif" font-size="${size}" font-weight="800" fill="#ffffff">${spans}</text>
  <text x="${PAD}" y="${H - 60}" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="700" letter-spacing="8" fill="rgba(255,255,255,0.85)">ZANGA</text>
</svg>`
}

type MediaRef = { id?: string } | string | null | undefined
const refId = (m: MediaRef): string | undefined =>
  typeof m === 'object' && m ? m.id : typeof m === 'string' ? m : undefined

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 50)

const force = process.argv[2] === 'force'
const payload = await getPayload({ config })

const all = await payload.find({
  collection: 'insights',
  limit: 500,
  depth: 1,
  overrideAccess: true,
})

let created = 0
let skipped = 0
const failed: string[] = []

for (const doc of all.docs as unknown as Array<Record<string, unknown>>) {
  const title = (doc.title as string) || '(untitled)'
  const category = (doc.category as string) || ''

  if (!force && refId(doc.image as MediaRef)) {
    skipped++
    continue
  }

  try {
    const png = await sharp(Buffer.from(coverSvg(title, category))).png().toBuffer()
    // Random suffix → unique Cloudinary public_id; never clobbers an existing asset.
    const name = `insight-cover-${slugify(title)}-${randomBytes(3).toString('hex')}.png`

    const media = await payload.create({
      collection: 'media',
      data: { alt: `${title} cover` },
      file: { data: png, mimetype: 'image/png', name, size: png.length },
      overrideAccess: true,
      disableTransaction: true,
    })

    await payload.update({
      collection: 'insights',
      id: doc.id as string,
      data: { image: media.id as string },
      overrideAccess: true,
      disableTransaction: true,
    })
    created++
    console.log(`  ✓ ${title}`)
  } catch (e) {
    failed.push(`${title} — ${(e as Error).message}`)
  }
}

console.log(`INSIGHT_COVER_DONE created=${created} skipped=${skipped} failed=${failed.length}`)
for (const f of failed) console.log(`  - ${f}`)
