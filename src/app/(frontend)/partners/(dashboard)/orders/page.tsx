import React from 'react'
import { getDashboardPartner } from '@/partners/dashboardData'
import PartnerOrders from '@/components/partners/PartnerOrders'

export const metadata = { title: 'Orders — Partner dashboard' }
export const dynamic = 'force-dynamic'

export default async function PartnerOrdersPage() {
  const { partner } = await getDashboardPartner()

  return (
    <div>
      <div className="mb-6">
        <h2 className="font-MonaSans text-2xl font-bold text-gray-800">Your orders</h2>
        <p className="mt-1 font-Montserrat text-sm text-gray-500">
          Your purchases, with per-file download links.
        </p>
      </div>

      <PartnerOrders partnerId={partner.id} />

      <p className="mt-10 font-Montserrat text-sm text-gray-400">
        Need help? Email{' '}
        <a
          href="mailto:partners@zangametrics.com"
          className="font-semibold text-gray-500 hover:text-terracotta"
        >
          partners@zangametrics.com
        </a>
      </p>
    </div>
  )
}
