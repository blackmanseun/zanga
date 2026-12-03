import React from 'react'
import PartnerAuthShell from '@/components/partners/PartnerAuthShell'
import SetPasswordForm from '@/components/partners/SetPasswordForm'

export const metadata = { title: 'Set a new password — Zanga' }

export default async function PartnerResetTokenPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  return (
    <PartnerAuthShell title="Set a new password" subtitle="Choose a new password for your partner account.">
      <SetPasswordForm token={token} mode="reset" />
    </PartnerAuthShell>
  )
}
