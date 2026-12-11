import React from 'react'
import Link from 'next/link'
import { FiLock } from 'react-icons/fi'

/**
 * Shown on /resources to a logged-out visitor. The whole library is partner-only,
 * so instead of listing nothing (or fake "coming soon" previews) we explain the
 * library is for approved partners and point to sign-in / become-a-partner.
 */
export default function ResourcesSignInGate() {
  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-gray-200 bg-gray-50/70 p-10 text-center md:p-14">
      <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-olive/15">
        <FiLock className="text-olive-dark" size={24} aria-hidden="true" />
      </div>
      <h2 className="font-MonaSans text-2xl font-bold text-gray-900">Partner Resources</h2>
      <p className="mx-auto mt-3 max-w-md font-Montserrat text-sm leading-relaxed text-gray-600">
        Our resource library — reports, toolkits, case studies and recorded sessions — is available
        to approved Zanga partners. Sign in to access it, or become a partner to get started.
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          href="/partners/login"
          className="rounded-full bg-olive px-8 py-3 text-center font-Montserrat text-sm font-semibold text-white transition-colors hover:bg-olive/90"
        >
          Partner sign in
        </Link>
        <Link
          href="/partners/become-a-partner"
          className="rounded-full border border-gray-300 px-8 py-3 text-center font-Montserrat text-sm font-semibold text-gray-700 transition-colors hover:border-olive hover:text-olive"
        >
          Become a partner
        </Link>
      </div>
    </div>
  )
}
