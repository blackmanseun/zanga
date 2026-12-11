import React from 'react'
import { headers as nextHeaders } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import CheckoutForm from '@/components/shop/CheckoutForm'
import { isDpoConfigured } from '@/lib/dpo'

export const metadata = { title: 'Checkout — Zanga Shop' }

// Reads the partner session, so it must never be statically cached.
export const dynamic = 'force-dynamic'

export default async function CheckoutPage() {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await nextHeaders() })

  const partner =
    user && user.collection === 'partners'
      ? {
          email: (user as { email: string }).email,
          firstName: (user as { firstName?: string }).firstName ?? null,
        }
      : null

  return (
    <section className="bg-white px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <h1 className="font-MonaSans text-4xl font-bold tracking-tight text-gray-900 md:text-5xl">
          Checkout
        </h1>
        <p className="mb-10 mt-2 font-Montserrat text-gray-500">
          Pay securely with card or mobile money. Your files are ready to download the moment payment
          is confirmed.
        </p>
        <CheckoutForm
          partnerEmail={partner?.email ?? null}
          partnerFirstName={partner?.firstName ?? null}
          paymentAvailable={isDpoConfigured()}
        />
      </div>
    </section>
  )
}
