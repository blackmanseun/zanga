import type { ServerProps, Where } from 'payload'
import React from 'react'
import Link from 'next/link'

/**
 * Summary cards shown above the admin dashboard (admin.components.beforeDashboard).
 * At-a-glance operational counts, each linking to the relevant screen. The
 * pending-approvals card is highlighted because it's the one that needs action.
 */
type Card = {
  label: string
  count: number
  href: string
  highlight?: boolean
}

export async function DashboardCards({ payload }: ServerProps) {
  const safeCount = async (collection: string, where?: Where) => {
    try {
      const { totalDocs } = await payload.count({
        collection: collection as never,
        where,
        overrideAccess: true,
      })
      return totalDocs
    } catch {
      return 0
    }
  }

  const [pending, partners, organizations, orders, demos] = await Promise.all([
    safeCount('partners', { status: { equals: 'pending' } }),
    safeCount('partners', { accountType: { equals: 'individual' } }),
    safeCount('partners', { accountType: { equals: 'group' } }),
    safeCount('orders'),
    safeCount('demo-requests'),
  ])

  const cards: Card[] = [
    { label: 'Partners awaiting approval', count: pending, href: '/admin/partner-approvals', highlight: true },
    { label: 'Partners', count: partners, href: '/admin/collections/partners' },
    { label: 'Organizations', count: organizations, href: '/admin/organizations' },
    { label: 'Orders', count: orders, href: '/admin/collections/orders' },
    { label: 'Demo requests', count: demos, href: '/admin/collections/demo-requests' },
  ]

  return (
    <div className="zanga-cards">
      {cards.map((card) => (
        <Link
          key={card.label}
          href={card.href}
          className={`zanga-card${card.highlight ? ' zanga-card--highlight' : ''}`}
        >
          <span className="zanga-card__count">{card.count}</span>
          <span className="zanga-card__label">{card.label}</span>
        </Link>
      ))}
    </div>
  )
}

export default DashboardCards
