import React from 'react'
import PartnerAuthShell from '@/components/partners/PartnerAuthShell'
import SetPasswordForm from '@/components/partners/SetPasswordForm'

export const metadata = { title: 'Activate your account — Zanga' }

export default async function PartnerActivatePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  return (
    <PartnerAuthShell
      title="Activate your account"
      subtitle="Set a password to activate your Zanga partner account and sign in."
    >
      <SetPasswordForm token={token} mode="activate" />
    </PartnerAuthShell>
  )
}
