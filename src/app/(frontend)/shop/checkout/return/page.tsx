import React from 'react'
import Link from 'next/link'
import { confirmAndFulfilOrder } from '@/shop/fulfilment'
import { formatPrice } from '@/components/shop/formatPrice'
import {
  onboardingLinks,
  ONBOARDING_SETUP_WINDOW,
  publicDetailsFormUrl,
  PUBLIC_DETAILS_REVIEW_WINDOW,
} from '@/shop/onboarding'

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
        {result.status === 'paid' &&
          (() => {
            const anyDownloads = result.view.items.some((item) => item.hasFile)
            return (
              <div>
                <p className="font-Montserrat text-sm font-semibold uppercase tracking-wide text-terracotta">
                  Payment confirmed
                </p>
                <h1 className="mt-2 font-MonaSans text-4xl font-bold tracking-tight text-gray-900 md:text-5xl">
                  Thank you for your order
                </h1>
                <p className="mt-3 font-Montserrat text-gray-500">
                  Your payment is confirmed. Please keep your order reference for any correspondence.
                </p>

                {/* Reference number */}
                <div className="mt-6 rounded-2xl border border-gray-200 bg-gray-50 px-5 py-4">
                  <p className="font-Montserrat text-xs uppercase tracking-wide text-gray-400">
                    Order reference
                  </p>
                  <p className="mt-0.5 font-MonaSans text-2xl font-bold text-gray-900">
                    {result.view.orderRef}
                  </p>
                </div>

                {/* Order summary */}
                <div className="mt-6 divide-y divide-gray-200 rounded-2xl border border-gray-200">
                  {result.view.items.map((item, i) => (
                    <div key={i} className="flex items-center justify-between gap-4 px-5 py-4">
                      <div className="min-w-0">
                        <p className="truncate font-Montserrat font-medium text-gray-900">{item.title}</p>
                        <p className="font-Montserrat text-sm text-gray-500">
                          {formatPrice(item.amount, result.view.currency)}
                        </p>
                      </div>
                      {item.hasFile ? (
                        <a
                          href={item.downloadUrl}
                          className="shrink-0 rounded-lg bg-terracotta px-4 py-2 font-Montserrat text-sm font-semibold text-white hover:opacity-90"
                        >
                          Download
                        </a>
                      ) : null}
                    </div>
                  ))}
                  <div className="flex items-center justify-between px-5 py-4">
                    <p className="font-MonaSans font-semibold text-gray-900">Total</p>
                    <p className="font-MonaSans font-semibold text-gray-900">
                      {formatPrice(result.view.total, result.view.currency)}
                    </p>
                  </div>
                </div>

                {/* Next steps */}
                {result.view.needsOnboarding ? (
                  <div className="mt-8 rounded-2xl border border-gray-100 bg-gray-50 p-6">
                    <h2 className="font-MonaSans text-lg font-bold text-gray-900">
                      Complete your programme setup
                    </h2>
                    <p className="mt-2 font-Montserrat text-sm leading-relaxed text-gray-600">
                      To roll out your assessment programme, complete the short pre-setup checklist so
                      we can set up your cohort. Once we have it, setup usually takes{' '}
                      {ONBOARDING_SETUP_WINDOW}.
                      {anyDownloads
                        ? ' Any downloadable items are available above and in your confirmation email.'
                        : ''}
                    </p>
                    <a
                      href={onboardingLinks.checklistUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 inline-block rounded-lg bg-terracotta px-5 py-3 font-Montserrat text-sm font-semibold text-white hover:opacity-90"
                    >
                      Complete the checklist
                    </a>
                    <p className="mt-4 font-Montserrat text-sm leading-relaxed text-gray-600">
                      Prefer to talk it through first?{' '}
                      <a
                        href={onboardingLinks.bookingUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="font-semibold text-terracotta hover:underline"
                      >
                        Schedule a call
                      </a>{' '}
                      with our support team, or email{' '}
                      <a
                        href={`mailto:${onboardingLinks.supportEmail}`}
                        className="font-semibold text-terracotta hover:underline"
                      >
                        {onboardingLinks.supportEmail}
                      </a>{' '}
                      (phone / WhatsApp {onboardingLinks.supportPhone}). We&rsquo;ve also sent these
                      details to{' '}
                      {result.view.email ? (
                        <span className="font-semibold text-gray-800">{result.view.email}</span>
                      ) : (
                        'your email'
                      )}
                      .
                    </p>
                  </div>
                ) : result.view.isPublicOrder ? (
                  <div className="mt-8 rounded-2xl border border-gray-100 bg-gray-50 p-6">
                    <h2 className="font-MonaSans text-lg font-bold text-gray-900">
                      One quick step to get started
                    </h2>
                    <p className="mt-2 font-Montserrat text-sm leading-relaxed text-gray-600">
                      To help us process your order, please complete the short form with the required
                      information. Once your details are in, our team will review them and provide
                      feedback within {PUBLIC_DETAILS_REVIEW_WINDOW}.
                      {anyDownloads
                        ? ' Any downloadable items are available above and in your confirmation email.'
                        : ''}
                    </p>
                    <a
                      href={publicDetailsFormUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 inline-block rounded-lg bg-terracotta px-5 py-3 font-Montserrat text-sm font-semibold text-white hover:opacity-90"
                    >
                      Submit your details
                    </a>
                    <p className="mt-4 font-Montserrat text-sm leading-relaxed text-gray-600">
                      Need assistance? Email{' '}
                      <a
                        href={`mailto:${onboardingLinks.supportEmail}`}
                        className="font-semibold text-terracotta hover:underline"
                      >
                        {onboardingLinks.supportEmail}
                      </a>{' '}
                      or contact us on {onboardingLinks.supportPhone} (WhatsApp / Call). We&rsquo;ve
                      also sent these details to{' '}
                      {result.view.email ? (
                        <span className="font-semibold text-gray-800">{result.view.email}</span>
                      ) : (
                        'your email'
                      )}
                      .
                    </p>
                  </div>
                ) : (
                  <div className="mt-8 rounded-2xl border border-gray-100 bg-gray-50 p-6">
                    <h2 className="font-MonaSans text-lg font-bold text-gray-900">What happens next</h2>
                    <p className="mt-2 font-Montserrat text-sm leading-relaxed text-gray-600">
                      Our team has been notified of your order and will be in touch
                      {result.view.email ? (
                        <>
                          {' '}
                          at{' '}
                          <span className="font-semibold text-gray-800">{result.view.email}</span>
                        </>
                      ) : null}{' '}
                      to arrange delivery and next steps.
                      {anyDownloads
                        ? ' Any downloadable items are available above and in your confirmation email.'
                        : ''}
                    </p>
                    <p className="mt-3 font-Montserrat text-sm leading-relaxed text-gray-600">
                      Questions? Email{' '}
                      <a
                        href="mailto:projects@zangametrics.com"
                        className="font-semibold text-terracotta hover:underline"
                      >
                        projects@zangametrics.com
                      </a>{' '}
                      and quote your order reference.
                    </p>
                  </div>
                )}

                <Link
                  href="/shop"
                  className="mt-8 inline-block font-Montserrat text-sm font-semibold text-terracotta hover:underline"
                >
                  ← Continue shopping
                </Link>
              </div>
            )
          })()}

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
