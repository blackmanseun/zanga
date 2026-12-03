'use client'

import React, { useState } from 'react'

export default function PartnerLogoutButton() {
  const [pending, setPending] = useState(false)
  const logout = async () => {
    setPending(true)
    try {
      await fetch('/api/partners/logout', { method: 'POST', credentials: 'include' })
    } catch {
      // ignore — navigate away regardless
    } finally {
      window.location.assign('/partners/login')
    }
  }
  return (
    <button
      type="button"
      onClick={logout}
      disabled={pending}
      className="text-sm text-terracotta hover:underline font-Montserrat disabled:opacity-60"
    >
      {pending ? 'Signing out…' : 'Sign out'}
    </button>
  )
}
