'use client'

import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

type Me = {
  firstName?: string
  lastName?: string
  email: string
  photoUrl?: string | null
  accountType?: string
  organisationName?: string | null
  logoUrl?: string | null
}

/**
 * Round avatar: the uploaded image if there is one, otherwise the initial.
 * `contain` fits a logo inside the circle (not cropped) on a white background.
 */
function Avatar({
  photoUrl,
  initial,
  className,
  contain,
}: {
  photoUrl?: string | null
  initial: string
  className: string
  contain?: boolean
}) {
  if (photoUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={photoUrl}
        alt=""
        className={`${className} rounded-full ${contain ? 'object-contain bg-white' : 'object-cover'}`}
      />
    )
  }
  return (
    <span
      className={`${className} flex items-center justify-center rounded-full bg-terracotta font-MonaSans font-bold text-white`}
    >
      {initial}
    </span>
  )
}

// Matches the solid nav button style in Header.tsx.
const SOLID_LOGIN =
  'font-Montserrat font-semibold transition-colors bg-terracotta text-white rounded-full hover:bg-terracotta/90'

function DashboardIcon() {
  return (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l9-9 9 9M5 10v10h5v-6h4v6h5V10" />
    </svg>
  )
}

function SignOutIcon() {
  return (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12H3m0 0l4-4m-4 4l4 4M15 4h4a2 2 0 012 2v12a2 2 0 01-2 2h-4" />
    </svg>
  )
}

/**
 * Navbar partner widget. On mount it asks Payload who the current partner is
 * (/api/partners/me, cookie-based). Signed out → the "Business Partner Login"
 * button. Signed in → an avatar that opens a dropdown with the partner's
 * details, a link to the dashboard, and sign out.
 */
export default function PartnerAccountMenu({
  variant = 'desktop',
  onNavigate,
}: {
  variant?: 'desktop' | 'mobile'
  onNavigate?: () => void
}) {
  const [me, setMe] = useState<Me | null>(null)
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const onDashboard = pathname === '/partners/account'

  useEffect(() => {
    let active = true
    fetch('/api/partners/me', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active) setMe((data?.user as Me) ?? null)
      })
      .catch(() => {
        if (active) setMe(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  async function signOut() {
    setSigningOut(true)
    try {
      await fetch('/api/partners/logout', { method: 'POST', credentials: 'include' })
    } catch {
      // ignore — navigate away regardless
    } finally {
      window.location.assign('/')
    }
  }

  const fullName = me ? [me.firstName, me.lastName].filter(Boolean).join(' ') : ''
  const isGroup = me?.accountType === 'group'
  // Organizations show their name + logo; individuals show their name + photo.
  const displayName = isGroup ? me?.organisationName || 'Organization' : fullName || 'Partner'
  const avatarUrl = (isGroup ? me?.logoUrl : me?.photoUrl) ?? null
  const initial = isGroup
    ? (me?.organisationName || me?.email || '?')
        .split(/\s+/)
        .filter(Boolean)
        .map((s) => s[0])
        .slice(0, 2)
        .join('')
        .toUpperCase() || '?'
    : (me?.firstName || me?.email || '?').charAt(0).toUpperCase()

  // ---- Mobile ----
  if (variant === 'mobile') {
    if (loading) return null
    if (!me) {
      return (
        <Link href="/partners/login" onClick={onNavigate} className={`${SOLID_LOGIN} px-5 py-2.5 text-center text-sm`}>
          Business Partner Login
        </Link>
      )
    }
    return (
      <div className="rounded-xl border border-gray-200 p-3">
        <div className="flex items-center gap-3 px-1 pb-3">
          <Avatar photoUrl={avatarUrl} initial={initial} contain={isGroup} className="h-9 w-9 shrink-0 text-sm" />
          <div className="min-w-0">
            <p className="truncate font-MonaSans text-sm font-semibold text-gray-900">{displayName}</p>
            <p className="truncate font-Montserrat text-xs text-gray-500">{me.email}</p>
          </div>
        </div>
        {!onDashboard && (
          <Link
            href="/partners/account"
            onClick={onNavigate}
            className="flex items-center gap-2.5 rounded-lg px-3 py-2 font-Montserrat text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            <DashboardIcon /> Go to dashboard
          </Link>
        )}
        <button
          type="button"
          onClick={signOut}
          disabled={signingOut}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left font-Montserrat text-sm font-semibold text-terracotta hover:bg-terracotta/5 disabled:opacity-60"
        >
          <SignOutIcon /> {signingOut ? 'Signing out…' : 'Sign out'}
        </button>
      </div>
    )
  }

  // ---- Desktop ----
  if (loading) {
    return <span className="h-9 w-9 animate-pulse rounded-full bg-gray-100" aria-hidden />
  }
  if (!me) {
    return (
      <Link href="/partners/login" className={`${SOLID_LOGIN} px-5 py-2.5 text-xs`}>
        Business Partner Login
      </Link>
    )
  }
  // On the dashboard itself the dropdown is redundant — just show the avatar as the
  // active page indicator (highlighted ring), with no menu.
  if (onDashboard) {
    return (
      <span
        title="You're on your dashboard"
        className="inline-flex rounded-full ring-2 ring-terracotta ring-offset-2 ring-offset-white"
      >
        <Avatar photoUrl={avatarUrl} initial={initial} contain={isGroup} className="h-9 w-9 text-sm" />
      </span>
    )
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        title={displayName}
        className="rounded-full outline-none transition hover:ring-2 hover:ring-terracotta/30 focus-visible:ring-2 focus-visible:ring-terracotta/40"
      >
        <Avatar photoUrl={avatarUrl} initial={initial} contain={isGroup} className="h-9 w-9 text-sm" />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg"
        >
          <div className="flex items-center gap-3 border-b border-gray-100 px-4 py-3">
            <Avatar photoUrl={avatarUrl} initial={initial} contain={isGroup} className="h-9 w-9 shrink-0 text-sm" />
            <div className="min-w-0">
              <p className="truncate font-MonaSans text-sm font-semibold text-gray-900">{displayName}</p>
              <p className="truncate font-Montserrat text-xs text-gray-500">{me.email}</p>
            </div>
          </div>
          <Link
            href="/partners/account"
            onClick={() => setOpen(false)}
            role="menuitem"
            className="flex items-center gap-2.5 px-4 py-2.5 font-Montserrat text-sm text-gray-700 hover:bg-gray-50"
          >
            <DashboardIcon /> Go to dashboard
          </Link>
          <button
            type="button"
            onClick={signOut}
            disabled={signingOut}
            role="menuitem"
            className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left font-Montserrat text-sm font-semibold text-terracotta hover:bg-terracotta/5 disabled:opacity-60"
          >
            <SignOutIcon /> {signingOut ? 'Signing out…' : 'Sign out'}
          </button>
        </div>
      )}
    </div>
  )
}
