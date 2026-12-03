import React from 'react'
import Link from 'next/link'
import PartnerAuthShell from '@/components/partners/PartnerAuthShell'
import RequestResetForm from '@/components/partners/RequestResetForm'

export const metadata = { title: 'Reset password — Zanga' }

export default function PartnerResetRequestPage() {
  return (
    <PartnerAuthShell
      title="Reset your password"
      subtitle="Enter your email and we’ll send you a link to set a new password."
      footer={
        <Link href="/partners/login" className="text-terracotta hover:underline font-semibold">
          Back to sign in
        </Link>
      }
    >
      <RequestResetForm />
    </PartnerAuthShell>
  )
}
