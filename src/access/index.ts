import type { Access, AccessArgs, FieldAccess } from 'payload'

type UserWithRole = { id: string; role?: 'admin' | 'editor' }

async function getRole(req: AccessArgs['req']): Promise<'admin' | 'editor' | undefined> {
  if (!req.user?.id) return undefined
  try {
    const user = await req.payload.findByID({
      collection: 'users',
      id: req.user.id as string,
      overrideAccess: true,
      depth: 0,
    }) as UserWithRole
    return user?.role
  } catch {
    return undefined
  }
}

export const isAdmin: Access = async ({ req }) =>
  (await getRole(req)) === 'admin'

export const isAdminOrEditor: Access = async ({ req }) => {
  const role = await getRole(req)
  return role === 'admin' || role === 'editor'
}

export const isAdminOrSelf: Access = async ({ req }) => {
  if (!req.user) return false
  const role = await getRole(req)
  if (role === 'admin') return true
  return { id: { equals: req.user.id } }
}

export const isAdminField: FieldAccess = async ({ req }) =>
  (await getRole(req)) === 'admin'

/** True when the requester is a logged-in, approved partner. */
export const isApprovedPartner: Access = async ({ req }) => {
  const user = req.user as { id?: string; collection?: string } | null
  if (!user?.id || user.collection !== 'partners') return false
  try {
    const partner = (await req.payload.findByID({
      collection: 'partners',
      id: user.id,
      overrideAccess: true,
      depth: 0,
    })) as { status?: string }
    return partner?.status === 'approved'
  } catch {
    return false
  }
}

/**
 * Read access for catalogue collections (resources, products): admins and
 * approved partners see everything; everyone else sees only public records.
 * Partner-only records are never returned to non-partners.
 */
export const publicOrPartnerRead: Access = async (args) => {
  if (await isAdmin(args)) return true
  if (await isApprovedPartner(args)) return true
  return { accessLevel: { equals: 'public' } }
}

/** Order read access: admins see all; a partner sees only their own orders. */
export const ordersRead: Access = async (args) => {
  if (await isAdmin(args)) return true
  const user = args.req.user as { id?: string; collection?: string } | null
  if (user?.id && user.collection === 'partners') {
    return { partner: { equals: user.id } }
  }
  return false
}
