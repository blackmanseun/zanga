import 'server-only'
import type { Payload } from 'payload'
import type { ResourceDoc } from '@/components/resources/ResourceCard'

type FindUser = Parameters<Payload['find']>[0]['user']

/**
 * Fetch the resources in one section's CMS category for this viewer. Access
 * control (overrideAccess: false + user) does the gating: partner-only
 * resources are returned only to approved partners / admins.
 */
export async function getSectionResources(
  payload: Payload,
  user: FindUser,
  category: string,
): Promise<ResourceDoc[]> {
  const res = await payload
    .find({
      collection: 'resources',
      overrideAccess: false,
      user,
      where: { category: { equals: category } },
      depth: 1,
      limit: 200,
      sort: '-createdAt',
    })
    .catch(() => ({ docs: [] as unknown[] }))

  return (res.docs as unknown[] as ResourceDoc[]).map((r) => ({ ...r, id: String(r.id) }))
}
