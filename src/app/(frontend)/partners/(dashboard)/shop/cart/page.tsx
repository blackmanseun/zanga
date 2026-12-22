import React from 'react'
import { getDashboardPartner } from '@/partners/dashboardData'
import CartView from '@/components/shop/CartView'

export const metadata = { title: 'Cart — Partner dashboard' }
export const dynamic = 'force-dynamic'

export default async function PartnerCartPage() {
  await getDashboardPartner()

  return (
    <div>
      <div className="mb-6">
        <h2 className="font-MonaSans text-2xl font-bold text-gray-800">Your cart</h2>
        <p className="mt-1 font-Montserrat text-sm text-gray-500">
          Digital tools and reports, ready to download after checkout.
        </p>
      </div>
      <CartView basePath="/partners/shop" />
    </div>
  )
}
