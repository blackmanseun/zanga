'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

/**
 * Extra links to the custom admin views, rendered after Payload's own nav links
 * (admin.components.afterNavLinks). Styled with Payload's own `nav__link`
 * classes so they sit flush with the built-in navigation.
 */
const LINKS: { href: string; label: string }[] = [
  { href: '/admin/partner-approvals', label: 'Partner approvals' },
  { href: '/admin/partners-list', label: 'Manage partners' },
  { href: '/admin/organizations', label: 'Organizations' },
  { href: '/admin/add-partner', label: 'Add partner' },
  { href: '/admin/bulk-import', label: 'Bulk import' },
  { href: '/admin/catalogue', label: 'Catalogue manager' },
]

export function NavLinks() {
  const pathname = usePathname()

  return (
    <React.Fragment>
      {LINKS.map(({ href, label }) => {
        const active = pathname?.startsWith(href)
        return (
          <Link
            key={href}
            href={href}
            className="nav__link"
            style={active ? { color: 'var(--zanga-olive-dark)' } : undefined}
          >
            <span className="nav__link-label">{label}</span>
          </Link>
        )
      })}
    </React.Fragment>
  )
}

export default NavLinks
