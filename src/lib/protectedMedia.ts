import path from 'path'

/**
 * Local-disk directory for protected-media files, used only when R2 is not
 * configured (dev fallback). Kept out of git. When R2_* env vars are set, the
 * S3/R2 storage adapter takes over and this directory is unused.
 */
export const PROTECTED_MEDIA_DIR = path.resolve(process.cwd(), '.protected-uploads')
