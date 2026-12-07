import { S3Client } from '@aws-sdk/client-s3'

/**
 * Cloudflare R2 (S3-compatible) config for protected downloads.
 *
 * R2 is OPTIONAL at build time: when the R2_* env vars are absent, the shop/
 * resource files stay on local-disk storage and the download route streams them
 * directly (dev only). Once these are set, the S3 storage adapter (wired in
 * payload.config.ts) stores files in R2 and the download route issues short-
 * lived presigned URLs instead.
 *
 * Expected env:
 *   R2_ACCOUNT_ID       (or R2_ENDPOINT for the full endpoint URL)
 *   R2_ACCESS_KEY_ID
 *   R2_SECRET_ACCESS_KEY
 *   R2_BUCKET
 */

export const R2_BUCKET = process.env.R2_BUCKET || ''

/** True only when every value needed to talk to R2 is present. */
export function isR2Configured(): boolean {
  return Boolean(
    process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY &&
      process.env.R2_BUCKET &&
      (process.env.R2_ENDPOINT || process.env.R2_ACCOUNT_ID),
  )
}

export function r2Endpoint(): string {
  if (process.env.R2_ENDPOINT) return process.env.R2_ENDPOINT
  return `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`
}

let cached: S3Client | null = null

/** Lazily-created, reused S3 client pointed at R2. Call only when configured. */
export function getR2Client(): S3Client {
  if (!cached) {
    cached = new S3Client({
      region: 'auto',
      endpoint: r2Endpoint(),
      credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID as string,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY as string,
      },
      forcePathStyle: true,
    })
  }
  return cached
}
