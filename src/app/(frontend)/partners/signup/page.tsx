import React from 'react'
import Link from 'next/link'
import PartnerAuthShell from '@/components/partners/PartnerAuthShell'
import PartnerSignupForm from '@/components/partners/PartnerSignupForm'

export const metadata = { title: 'Become a partner — Zanga' }

export default function PartnerSignupPage() {
  return (
    <PartnerAuthShell
      title="Create a partner account"
      subtitle="Sign up to request partner access. We review new accounts before activating them."
      footer={
        <>
          Already have an account?{' '}
          <Link href="/partners/login" className="text-terracotta hover:underline font-semibold">
            Sign in
          </Link>
        </>
      }
    >
      <PartnerSignupForm />
    </PartnerAuthShell>
  )
}
