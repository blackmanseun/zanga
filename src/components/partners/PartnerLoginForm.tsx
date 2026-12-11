'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { FiEye, FiEyeOff } from 'react-icons/fi'
import { inputClasses, labelClasses, FormError } from '@/components/modal/ModalFormFields'

/**
 * Signs a partner in via Payload's REST login endpoint (same-origin, so the
 * auth cookie is set automatically), then does a full navigation to the account
 * page so the server renders with the new session.
 */
export default function PartnerLoginForm() {
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setPending(true)
    const form = new FormData(e.currentTarget)
    const email = String(form.get('email') || '').trim().toLowerCase()
    const password = String(form.get('password') || '')

    try {
      const res = await fetch('/api/partners/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      })
      if (res.ok) {
        window.location.assign('/partners/account')
        return
      }
      const data = (await res.json().catch(() => null)) as { errors?: { message?: string }[] } | null
      setError(
        data?.errors?.[0]?.message ||
          'We couldn’t sign you in. Check your email and password and try again.',
      )
    } catch {
      setError('We couldn’t reach the server. Please check your connection and try again.')
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="li-email" className={labelClasses}>Email</label>
        <input id="li-email" name="email" type="email" required autoComplete="email" className={inputClasses} />
      </div>
      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="li-password" className={labelClasses}>Password</label>
          <Link href="/partners/reset" className="text-xs text-terracotta hover:underline font-Montserrat mb-2">
            Forgot password?
          </Link>
        </div>
        <div className="relative">
          <input
            id="li-password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            required
            autoComplete="current-password"
            className={`${inputClasses} pr-11`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 focus:outline-none focus-visible:text-olive"
          >
            {showPassword ? <FiEyeOff size={18} aria-hidden="true" /> : <FiEye size={18} aria-hidden="true" />}
          </button>
        </div>
      </div>
      <FormError message={error} />
      <button
        type="submit"
        disabled={pending}
        className="w-full bg-olive text-white py-3.5 rounded-md font-semibold hover:bg-olive/90 transition-colors font-Montserrat disabled:opacity-60 disabled:cursor-wait"
      >
        {pending ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  )
}
