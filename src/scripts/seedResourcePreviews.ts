/**
 * Generate first-page preview images for resource documents.
 *
 *   npx payload run src/scripts/seedResourcePreviews.ts            (create)
 *   npx payload run src/scripts/seedResourcePreviews.ts force      (re-generate all)
 *   npx payload run src/scripts/seedResourcePreviews.ts cleanup    (remove previews)
 *
 * For each resource that has a `file` but no `preview`, it reads the PDF from
 * storage (R2 when configured, else the local protected-media dir), renders
 * page 1 to a PNG, uploads that PNG to protected-media, and sets it as the
 * resource's `preview`. Previews live in protected-media so confidential docs
 * stay gated (served via /resources/:id/preview). Idempotent by default.
 */
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { getPayload } from 'payload'
import config from '@payload-config'
import { pdf } from 'pdf-to-img'
import { GetObjectCommand } from '@aws-sdk/client-s3'
import { getR2Client, isR2Configured, R2_BUCKET } from '@/lib/r2'
import { PROTECTED_MEDIA_DIR } from '@/lib/protectedMedia'

const RENDER_SCALE = 1.5

type MediaRef = { id?: string; filename?: string; mimeType?: string } | string | null | undefined

const refId = (m: MediaRef): string | undefined =>
  typeof m === 'object' && m ? m.id : typeof m === 'string' ? m : undefined

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 60)

/** Read a protected-media file's bytes from R2, or local disk in dev. */
async function readStoredFile(filename: string): Promise<Buffer | null> {
  if (isR2Configured()) {
    try {
      const obj = await getR2Client().send(
        new GetObjectCommand({ Bucket: R2_BUCKET, Key: filename }),
      )
      const bytes = await obj.Body?.transformToByteArray()
      return bytes ? Buffer.from(bytes) : null
    } catch (e) {
      console.log(`  ! R2 read failed for ${filename}: ${(e as Error).message}`)
      return null
    }
  }
  const local = join(PROTECTED_MEDIA_DIR, filename)
  return existsSync(local) ? readFileSync(local) : null
}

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
    })
    try {
      await payload.delete({ collection: 'protected-media', id: previewId, overrideAccess: true })
    } catch {
      // media may already be gone
    }
    removed++
  }
  console.log(`PREVIEW_CLEANUP_DONE removed=${removed}`)
} else {
  const force = mode === 'force'
  let created = 0
  let skipped = 0
  const failed: string[] = []

  for (const doc of all.docs as unknown as Array<Record<string, unknown>>) {
    const title = (doc.title as string) || '(untitled)'
    if (!force && refId(doc.preview as MediaRef)) {
      skipped++
      continue
    }
    const file = doc.file as MediaRef
    const filename = typeof file === 'object' && file ? file.filename : undefined
    if (!filename) {
      failed.push(`${title} — no file`)
      continue
    }

    const bytes = await readStoredFile(filename)
    if (!bytes) {
      failed.push(`${title} — could not read ${filename}`)
      continue
    }

    try {
      const document = await pdf(bytes, { scale: RENDER_SCALE })
      const png = await document.getPage(1)

      const media = await payload.create({
        collection: 'protected-media',
        data: { label: `${title} (preview)` },
        file: {
          data: png,
          mimetype: 'image/png',
          name: `${slugify(title)}-preview.png`,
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
      created++
      console.log(`  ✓ ${title}`)
    } catch (e) {
      failed.push(`${title} — ${(e as Error).message}`)
    }
  }

  console.log(`PREVIEW_SEED_DONE created=${created} skipped=${skipped} failed=${failed.length}`)
  for (const f of failed) console.log(`  - ${f}`)
}
