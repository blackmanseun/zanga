import type { CollectionConfig } from 'payload'
import { isAdmin } from '../access'

/**
 * Private files for gated resources and shop products. These are NEVER served
 * publicly: delivery happens through an entitlement-checked server action that
 * issues short-lived presigned URLs.
 *
 * Storage: local disk for now. Swap to the S3-compatible Cloudflare R2 adapter
 * (@payloadcms/storage-s3 pointed at the R2 endpoint) once the R2_* credentials
 * are available — no schema change, just a storage adapter in payload.config.
 */
export const ProtectedMedia: CollectionConfig = {
  slug: 'protected-media',
  admin: {
    group: 'Library',
    description: 'Private files for gated resources and shop products — delivered only via expiring links.',
  },
  access: {
    // The admin panel manages files; partner/buyer downloads go through the
    // (future) entitlement-checked download action, which runs overrideAccess.
    read: isAdmin,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  upload: {
    // Default (local) storage until R2 credentials are wired in.
  },
  fields: [
    {
      name: 'label',
      type: 'text',
      admin: {
        description: 'Optional internal label to identify this file.',
      },
    },
  ],
}
