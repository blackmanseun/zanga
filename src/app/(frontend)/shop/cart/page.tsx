import React from 'react'
import CartView from '@/components/shop/CartView'

export const metadata = { title: 'Shopping Cart — Zanga Shop' }

export default function CartPage() {
  return (
    <section className="bg-white px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <h1 className="font-MonaSans text-4xl font-bold tracking-tight text-gray-900 md:text-5xl">
          Shopping Cart
        </h1>
        <p className="mb-10 mt-2 font-Montserrat text-gray-500">
          Digital tools and reports, ready to download after checkout.
        </p>
        <CartView />
      </div>
    </section>
  )
}
