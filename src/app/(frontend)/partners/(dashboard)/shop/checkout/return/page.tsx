import React from 'react'
import { confirmAndFulfilOrder } from '@/shop/fulfilment'
import CheckoutReturnView from '@/components/shop/CheckoutReturnView'
import { getDashboardPartner } from '@/partners/dashboardData'

export const metadata = { title: 'Order confirmation — Partner dashboard' }

// Verifies payment with DPO on each visit, so it must never be statically cached.
export const dynamic = 'force-dynamic'

export default async function PartnerCheckoutReturnPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>
}) {
  await getDashboardPartner()
  const { order: orderRef } = await searchParams
  const result = await confirmAndFulfilOrder(orderRef ?? '')

  return (
    <div className="mx-auto max-w-2xl">
      <CheckoutReturnView result={result} orderRef={orderRef} basePath="/partners/shop" />
    </div>
  )
}
