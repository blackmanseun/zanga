'use client'

import React from 'react'
import { usePathname } from 'next/navigation'
import Header from './Header'
import Footer from './Footer'
import ScrollToTop from './ui/ScrollToTop'
import LiveChat from './LiveChat'
import CartDrawer from './shop/CartDrawer'

/**
 * Wraps the frontend page content with the site chrome (Header, Footer, etc.),
 * except on the partner auth screens, which are full-bleed split-screen pages
 * with their own "back to website" link (see PartnerAuthShell).
 */
const BARE_PREFIXES = [
  '/partners/login',
  '/partners/signup',
  '/partners/reset',
  '/partners/activate',
  // The partner dashboard is self-contained, with its own sidebar chrome (see
  // PartnerDashboardChrome), so these routes skip the site Header/Footer.
  '/partners/account',
  '/partners/shop',
  '/partners/getting-started',
  '/partners/about-zanga',
  '/partners/assessments',
  '/partners/marketing',
  '/partners/orders',
  '/partners/coaches',
  '/partners/profile',
]

export default function SiteFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || ''
  const bare = BARE_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  )

  if (bare) return <>{children}</>

  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
      <CartDrawer />
      <ScrollToTop />
      <LiveChat />
    </>
  )
}
