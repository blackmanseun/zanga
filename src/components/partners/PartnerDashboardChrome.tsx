'use client'

import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import CartDrawer from '@/components/shop/CartDrawer'

type NavDef = {
  href: string
  label: string
  icon: React.ReactNode
}

function IconOverview() {
  return (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 17l5-5 4 4 7-8" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 21h18" />
    </svg>
  )
}
function IconShop() {
  return (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 7h12l-1 13H7L6 7z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 7V5a3 3 0 016 0v2" />
    </svg>
  )
}
function IconResources() {
  return (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 5a2 2 0 012-2h9a2 2 0 012 2v16l-6-3-6 3V5z" />
    </svg>
  )
}
function IconOrders() {
  return (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 4h16v16l-2.5-1.5L15 20l-3-1.5L9 20l-2.5-1.5L4 20V4z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 9h8M8 13h5" />
    </svg>
  )
}
function IconCoaches() {
  return (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 11a3 3 0 100-6 3 3 0 000 6z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M2 20a6 6 0 0112 0M17 11a3 3 0 10-2-5.2M18.5 20a6 6 0 00-3.5-5.5" />
    </svg>
  )
}
function IconProfile() {
  return (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 12a4 4 0 100-8 4 4 0 000 8z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 20a7 7 0 0114 0" />
    </svg>
  )
}
function IconLogout() {
  return (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12H4m0 0l4-4m-4 4l4 4" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M10 4h8a2 2 0 012 2v12a2 2 0 01-2 2h-8" />
    </svg>
  )
}

// Coaches is inserted (before Profile) only for group accounts — see buildNav.
function buildNav(isGroup: boolean): NavDef[] {
  return [
    { href: '/partners/account', label: 'Overview', icon: <IconOverview /> },
    { href: '/partners/shop', label: 'Shop', icon: <IconShop /> },
    { href: '/partners/resources', label: 'Resources', icon: <IconResources /> },
    { href: '/partners/orders', label: 'Orders', icon: <IconOrders /> },
    ...(isGroup
      ? [{ href: '/partners/coaches', label: 'Coaches', icon: <IconCoaches /> }]
      : []),
    { href: '/partners/profile', label: 'Profile', icon: <IconProfile /> },
  ]
}

const STATUS_META: Record<string, { label: string; dot: string; text: string; bg: string }> = {
  approved: { label: 'Approved', dot: 'bg-green-500', text: 'text-green-700', bg: 'bg-green-50' },
  pending: { label: 'Pending approval', dot: 'bg-amber-500', text: 'text-amber-700', bg: 'bg-amber-50' },
  suspended: { label: 'Suspended', dot: 'bg-red-500', text: 'text-red-700', bg: 'bg-red-50' },
}

export default function PartnerDashboardChrome({
  name,
  avatarInitial,
  photoUrl,
  status,
  isGroup,
  organisationName,
  adminName,
  email,
  children,
}: {
  name: string
  avatarInitial: string
  photoUrl?: string | null
  status: string
  isGroup: boolean
  organisationName?: string | null
  adminName: string
  email: string
  children: React.ReactNode
}) {
  const pathname = usePathname() || ''
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  const statusMeta = STATUS_META[status] ?? STATUS_META.pending
  const nav = buildNav(isGroup)

  // Close the account dropdown on an outside click or Escape.
  useEffect(() => {
    if (!menuOpen) return
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false)
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`)
  const activeLabel = nav.find((item) => isActive(item.href))?.label ?? 'Overview'

  const logout = async () => {
    setLoggingOut(true)
    try {
      await fetch('/api/partners/logout', { method: 'POST', credentials: 'include' })
    } catch {
      // navigate away regardless
    } finally {
      window.location.assign('/partners/login')
    }
  }

  const sidebar = (
    <div className="flex h-full flex-col" style={{ backgroundColor: '#1A1A2E' }}>
      {/* Logo */}
      <div className="flex items-center gap-2 px-6 pb-8 pt-7">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/zanga-logo.png" alt="Zanga" className="h-10 w-auto" />
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1.5 px-3">
        {nav.map((item) => {
          const active = isActive(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`group relative flex w-full items-center gap-4 rounded-xl px-4 py-3.5 font-Montserrat text-sm transition-colors ${
                active
                  ? 'bg-white/10 font-semibold text-white'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              {active && (
                <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-terracotta" />
              )}
              <span className={active ? 'text-terracotta' : 'text-gray-400 group-hover:text-white'}>
                {item.icon}
              </span>
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* Logout */}
      <div className="px-3 pb-6">
        <button
          type="button"
          onClick={logout}
          disabled={loggingOut}
          className="flex w-full items-center gap-4 rounded-xl px-4 py-3.5 font-Montserrat text-sm text-gray-400 transition-colors hover:bg-white/5 hover:text-white disabled:opacity-60"
        >
          <span className="text-gray-400">
            <IconLogout />
          </span>
          {loggingOut ? 'Signing out…' : 'Logout'}
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'rgb(250, 248, 246)' }}>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">{sidebar}</aside>

      {/* Mobile sidebar + backdrop */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="absolute inset-y-0 left-0 w-64">{sidebar}</aside>
        </div>
      )}

      {/* Content */}
      <div className="lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-30 border-b border-gray-200 bg-white">
          <div className="flex items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open menu"
                className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
              >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <h1 className="font-MonaSans text-xl font-bold text-gray-800 sm:text-2xl">
                {activeLabel}
              </h1>
            </div>
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2 transition-colors hover:bg-gray-100 sm:gap-3 sm:pr-3"
              >
                {/* Profile image / logo — comes first */}
                {photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={photoUrl}
                    alt=""
                    className="h-10 w-10 rounded-full border border-gray-200 bg-white object-contain p-0.5"
                  />
                ) : (
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-terracotta font-MonaSans text-sm font-bold text-white">
                    {avatarInitial}
                  </span>
                )}
                {/* "Hi, name" — follows the image */}
                <span className="hidden font-Montserrat text-sm text-gray-600 sm:inline">
                  Hi, <span className="font-semibold text-gray-800">{name}</span>
                </span>
                <svg
                  className={`h-4 w-4 text-gray-400 transition-transform ${menuOpen ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl"
                >
                  <div className="px-4 py-4">
                    {isGroup ? (
                      <>
                        <p className="font-Montserrat text-xs font-semibold uppercase tracking-wide text-gray-400">
                          Company
                        </p>
                        <p className="truncate font-MonaSans text-base font-semibold text-gray-800">
                          {organisationName || email}
                        </p>
                        {adminName && (
                          <>
                            <p className="mt-3 font-Montserrat text-xs font-semibold uppercase tracking-wide text-gray-400">
                              Admin
                            </p>
                            <p className="truncate font-Montserrat text-sm text-gray-700">
                              {adminName}
                            </p>
                          </>
                        )}
                      </>
                    ) : (
                      <>
                        <p className="truncate font-MonaSans text-base font-semibold text-gray-800">
                          {adminName || name}
                        </p>
                        <p className="truncate font-Montserrat text-sm text-gray-500">{email}</p>
                      </>
                    )}
                  </div>

                  <div className="border-t border-gray-100 px-4 py-3">
                    <p className="mb-1.5 font-Montserrat text-xs font-semibold uppercase tracking-wide text-gray-400">
                      Account status
                    </p>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-Montserrat text-xs font-semibold ${statusMeta.bg} ${statusMeta.text}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dot}`} />
                      {statusMeta.label}
                    </span>
                  </div>

                  <div className="border-t border-gray-100 p-2">
                    <Link
                      href="/partners/profile"
                      onClick={() => setMenuOpen(false)}
                      className="block rounded-lg px-3 py-2 font-Montserrat text-sm text-gray-700 transition-colors hover:bg-gray-50"
                      role="menuitem"
                    >
                      View profile
                    </Link>
                    <button
                      type="button"
                      onClick={logout}
                      disabled={loggingOut}
                      className="block w-full rounded-lg px-3 py-2 text-left font-Montserrat text-sm text-terracotta transition-colors hover:bg-terracotta/5 disabled:opacity-60"
                      role="menuitem"
                    >
                      {loggingOut ? 'Signing out…' : 'Logout'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main */}
        <main className="px-4 py-8 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>

      {/* Cart drawer (the site chrome is bypassed on the dashboard, so host it here) */}
      <CartDrawer />
    </div>
  )
}
