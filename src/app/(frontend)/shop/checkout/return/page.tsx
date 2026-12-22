import React from 'react'
import { confirmAndFulfilOrder } from '@/shop/fulfilment'
import CheckoutReturnView from '@/components/shop/CheckoutReturnView'

export const metadata = { title: 'Order confirmation — Zanga Shop' }

// Verifies payment with DPO on each visit, so it must never be statically cached.
export const dynamic = 'force-dynamic'

export default async function CheckoutReturnPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>
}) {
  const { order: orderRef } = await searchParams
  const result = await confirmAndFulfilOrder(orderRef ?? '')

  return (
    <section className="bg-white px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl">
        <CheckoutReturnView result={result} orderRef={orderRef} basePath="/shop" />
      </div>
    </section>
  )
}
