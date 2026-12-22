import React from 'react'
import { getDashboardPartner } from '@/partners/dashboardData'
import CheckoutForm from '@/components/shop/CheckoutForm'
import { isDpoConfigured } from '@/lib/dpo'

export const metadata = { title: 'Checkout — Partner dashboard' }
export const dynamic = 'force-dynamic'

export default async function PartnerCheckoutPage() {
  const { partner } = await getDashboardPartner()

  return (
    <div>
      <div className="mb-6">
        <h2 className="font-MonaSans text-2xl font-bold text-gray-800">Checkout</h2>
        <p className="mt-1 font-Montserrat text-sm text-gray-500">
          Pay securely with card or mobile money. Your files are ready to download the moment payment
          is confirmed.
        </p>
      </div>
      <CheckoutForm
        partnerEmail={partner.email}
        partnerFirstName={partner.firstName ?? null}
        paymentAvailable={isDpoConfigured()}
        basePath="/partners/shop"
      />
    </div>
  )
}
