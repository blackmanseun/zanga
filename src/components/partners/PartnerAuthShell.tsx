import React from 'react'
import Link from 'next/link'

/** Centered card used by all partner auth pages (login, signup, reset, activate). */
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
    <section className="min-h-[70vh] flex items-center justify-center px-4 py-16" style={{ backgroundColor: 'rgb(250, 248, 246)' }}>
      <div className="w-full max-w-md">
        <div className="bg-white border border-gray-200 rounded-2xl shadow-[0_20px_40px_-24px_rgba(0,0,0,0.25)] p-8 sm:p-10">
          <Link href="/" className="inline-block mb-6 text-xl font-bold text-gray-800 font-MonaSans tracking-tight">
            Zanga
          </Link>
          <h1 className="text-2xl font-bold text-gray-800 font-MonaSans mb-2">{title}</h1>
          {subtitle ? <p className="text-gray-500 text-sm font-Montserrat mb-6 leading-relaxed">{subtitle}</p> : <div className="mb-6" />}
          {children}
        </div>
        {footer ? <div className="text-center text-sm text-gray-500 font-Montserrat mt-6">{footer}</div> : null}
      </div>
    </section>
  )
}
