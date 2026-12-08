import React from 'react'
import Link from 'next/link'
import { confirmAndFulfilOrder } from '@/shop/fulfilment'
import { formatPrice } from '@/components/shop/formatPrice'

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
        {result.status === 'paid' && (
          <div>
            <p className="font-Montserrat text-sm font-semibold uppercase tracking-wide text-terracotta">
              Payment confirmed
            </p>
            <h1 className="mt-2 font-MonaSans text-4xl font-bold tracking-tight text-gray-900 md:text-5xl">
              Thank you for your order
            </h1>
            <p className="mt-3 font-Montserrat text-gray-500">
              Order <span className="font-semibold text-gray-700">{result.view.orderRef}</span> is
              paid. Your downloads are ready below
              {result.view.email ? (
                <>
                  , and we&rsquo;ve emailed them to{' '}
                  <span className="font-semibold text-gray-700">{result.view.email}</span>
                </>
              ) : null}
              .
            </p>

            <div className="mt-8 divide-y divide-gray-200 rounded-2xl border border-gray-200">
              {result.view.items.map((item, i) => (
                <div key={i} className="flex items-center justify-between gap-4 px-5 py-4">
                  <div className="min-w-0">
                    <p className="truncate font-Montserrat font-medium text-gray-900">{item.title}</p>
                    <p className="font-Montserrat text-sm text-gray-500">
                      {formatPrice(item.amount, result.view.currency)}
                    </p>
                  </div>
                  <a
                    href={item.downloadUrl}
                    className="shrink-0 rounded-lg bg-terracotta px-4 py-2 font-Montserrat text-sm font-semibold text-white hover:opacity-90"
                  >
                    Download
                  </a>
                </div>
              ))}
              <div className="flex items-center justify-between px-5 py-4">
                <p className="font-MonaSans font-semibold text-gray-900">Total</p>
                <p className="font-MonaSans font-semibold text-gray-900">
                  {formatPrice(result.view.total, result.view.currency)}
                </p>
              </div>
            </div>

            <p className="mt-6 font-Montserrat text-sm text-gray-500">
              Keep your receipt email — those links let you re-download your files any time.
            </p>
            <Link
              href="/shop"
              className="mt-8 inline-block font-Montserrat text-sm font-semibold text-terracotta hover:underline"
            >
              ← Continue shopping
            </Link>
          </div>
        )}

        {result.status === 'failed' && (
          <div>
            <h1 className="font-MonaSans text-4xl font-bold tracking-tight text-gray-900 md:text-5xl">
              Payment not completed
            </h1>
            <p className="mt-3 font-Montserrat text-gray-500">
              Your payment didn&rsquo;t go through, so the order wasn&rsquo;t charged. You can head
              back to your cart and try again.
            </p>
            <Link
              href="/shop/cart"
              className="mt-8 inline-block rounded-lg bg-terracotta px-5 py-3 font-Montserrat text-sm font-semibold text-white hover:opacity-90"
            >
              Return to cart
            </Link>
          </div>
        )}

        {result.status === 'unconfirmed' && (
          <div>
            <h1 className="font-MonaSans text-4xl font-bold tracking-tight text-gray-900 md:text-5xl">
              We&rsquo;re confirming your payment
            </h1>
            <p className="mt-3 font-Montserrat text-gray-500">
              We couldn&rsquo;t confirm your payment just yet. If you completed it, please refresh
              this page in a moment. If you were charged but this keeps showing, contact us at{' '}
              <a
                href="mailto:commercial@zangametrics.com"
                className="font-semibold text-terracotta hover:underline"
              >
                commercial@zangametrics.com
              </a>{' '}
              {orderRef ? (
                <>
                  with your order reference <span className="font-semibold">{orderRef}</span>
                </>
              ) : null}
              .
            </p>
            <Link
              href="/shop/cart"
              className="mt-8 inline-block font-Montserrat text-sm font-semibold text-terracotta hover:underline"
            >
              ← Back to cart
            </Link>
          </div>
        )}

        {result.status === 'notfound' && (
          <div>
            <h1 className="font-MonaSans text-4xl font-bold tracking-tight text-gray-900 md:text-5xl">
              Order not found
            </h1>
            <p className="mt-3 font-Montserrat text-gray-500">
              We couldn&rsquo;t find that order. If you just paid, double-check the link from your
              receipt email.
            </p>
            <Link
              href="/shop"
              className="mt-8 inline-block font-Montserrat text-sm font-semibold text-terracotta hover:underline"
            >
              ← Back to the shop
            </Link>
          </div>
        )}
      </div>
    </section>
  )
}
