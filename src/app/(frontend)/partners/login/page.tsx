import React from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { headers as nextHeaders } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import PartnerAuthShell from '@/components/partners/PartnerAuthShell'
import PartnerLoginForm from '@/components/partners/PartnerLoginForm'

export const metadata = { title: 'Partner sign in — Zanga' }

// Reads the session to bounce already-signed-in partners, so never cache.
export const dynamic = 'force-dynamic'

export default async function PartnerLoginPage() {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await nextHeaders() })
  if (user && user.collection === 'partners') {
    redirect('/partners/account')
  }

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
