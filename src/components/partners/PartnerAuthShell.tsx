import React from 'react'
import Link from 'next/link'
import PartnerAuthPanel from './PartnerAuthPanel'

/**
 * Split-screen shell used by all partner auth pages (login, signup, reset,
 * activate): the form on the left, a brand/testimonial panel on the right.
 * Rendered full-bleed (the site header/footer are hidden on these routes via
 * SiteFrame), so it includes its own "back to website" link.
 */
export default function PartnerAuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string
  subtitle?: string
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-white">
      {/* Left: form column */}
      <div className="flex flex-col justify-center px-6 sm:px-10 lg:px-16 py-10">
        <div className="w-full max-w-md mx-auto lg:mx-0">
          <Link
            href="/"
            className="flex w-fit items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 font-Montserrat mb-10 transition-colors"
          >
            <span aria-hidden="true">&#8592;</span> Back to website
          </Link>

          <Link href="/" className="block w-fit mb-7" aria-label="Zanga home">
            <img src="/images/zanga-logo.svg" alt="Zanga" className="w-[56px]" />
          </Link>

          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 font-MonaSans mb-2">
            {title}
          </h1>
          {subtitle ? (
            <p className="text-gray-500 font-Montserrat mb-8 leading-relaxed">{subtitle}</p>
          ) : (
            <div className="mb-8" />
          )}

          {children}

          {footer ? (
            <div className="text-sm text-gray-500 font-Montserrat mt-8">{footer}</div>
          ) : null}
        </div>
      </div>

      {/* Right: brand panel */}
      <PartnerAuthPanel />
    </div>
  )
}
