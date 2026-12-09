import React from 'react'
import Link from 'next/link'

/**
 * A "Partners" group for the dashboard, rendered with Payload's own
 * collection-card classes so it matches the native Collections grid. Its cards
 * route to the custom admin views instead of the raw collection list:
 *   - Partners      → /admin/partners-list   (clean individual-partner manager)
 *   - Organizations → /admin/organizations   (group accounts + coaches)
 *
 * The native Partners collection is hidden (admin.hidden in Partners.ts) so this
 * replaces its auto-generated card. Registered in admin.components.beforeDashboard.
 */
const CARDS = [
  { id: 'partners', title: 'Partners', href: '/admin/partners-list', aria: 'Show all partners' },
  { id: 'organizations', title: 'Organizations', href: '/admin/organizations', aria: 'Show all organizations' },
]

export function DashboardPartnersGroup() {
  return (
    <div className="collections">
      <div className="collections__wrap">
        <div className="collections__group">
          <h2 className="collections__label">Partners</h2>
          <ul className="collections__card-list">
            {CARDS.map((c) => (
              <li key={c.id}>
                <div className="card card--has-onclick" id={`card-${c.id}`}>
                  <h3 className="card__title">{c.title}</h3>
                  <Link className="card__click" href={c.href} aria-label={c.aria} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

export default DashboardPartnersGroup
