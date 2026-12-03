import React from 'react'
import Link from 'next/link'
import PartnerAuthShell from '@/components/partners/PartnerAuthShell'
import PartnerLoginForm from '@/components/partners/PartnerLoginForm'

export const metadata = { title: 'Partner sign in — Zanga' }

export default function PartnerLoginPage() {
  return (
    <PartnerAuthShell
      title="Partner sign in"
      subtitle="Access your partner resources and the shop."
      footer={
        <>
          New partner?{' '}
          <Link href="/partners/signup" className="text-terracotta hover:underline font-semibold">
            Create an account
          </Link>
        </>
      }
    >
      <PartnerLoginForm />
    </PartnerAuthShell>
  )
}
