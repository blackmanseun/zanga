import { v2 as cloudinary } from 'cloudinary'

/** Dedicated folder so partner avatars never mix with the Media library. */
const AVATAR_FOLDER = 'zanga-partners/avatars'

let configured = false

function ensureConfigured(): boolean {
  if (configured) return true
  const cloud_name = process.env.CLOUDINARY_CLOUD_NAME
  const api_key = process.env.CLOUDINARY_API_KEY
  const api_secret = process.env.CLOUDINARY_API_SECRET
  if (!cloud_name || !api_key || !api_secret) return false
  cloudinary.config({ cloud_name, api_key, api_secret, secure: true })
  configured = true
  return true
}

export function isCloudinaryConfigured(): boolean {
  return ensureConfigured()
}

/**
 * Upload a partner avatar to Cloudinary, in its own folder, with a deterministic
 * public id per partner so a re-upload overwrites the previous file (no orphans).
 * The image is already square from the client-side cropper; we just normalise it
 * to 512×512 JPEG. Returns a cache-busted secure URL, or null on failure.
 */
export async function uploadPartnerAvatar(partnerId: string, buffer: Buffer): Promise<string | null> {
  if (!ensureConfigured()) {
    console.error('Cloudinary not configured — cannot upload partner avatar')
    return null
  }
  try {
    const result = await new Promise<{ secure_url: string }>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            folder: AVATAR_FOLDER,
            public_id: `partner_${partnerId}`,
            overwrite: true,
            invalidate: true,
            resource_type: 'image',
            format: 'jpg',
            transformation: [{ width: 512, height: 512, crop: 'fill' }],
          },
          (error, res) => {
            if (error || !res) reject(error ?? new Error('No Cloudinary response'))
            else resolve(res as { secure_url: string })
          },
        )
        .end(buffer)
    })
    // The public id is reused, so the URL is stable across uploads — add a version
    // query so browsers and the CDN pick up the new image immediately.
    return `${result.secure_url}?v=${Date.now()}`
  } catch (error) {
    console.error('Partner avatar upload failed', error)
    return null
  }
}
