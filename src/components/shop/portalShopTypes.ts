import type { ShopProduct } from './shopTypes'

/** A portal-shop product carrying the extra fields the details modal needs. */
export type PortalProduct = ShopProduct & {
  description?: unknown
  requiredProducts: { id: string; title: string }[]
  requiresNote?: string | null
}
