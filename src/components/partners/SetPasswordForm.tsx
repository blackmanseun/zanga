'use client'

import React from 'react'
import Link from 'next/link'
import { inputClasses, labelClasses, FormError } from '@/components/modal/ModalFormFields'
import { setPassword } from '@/partners/actions'
import { useAuthForm } from './useAuthForm'

const Required = () => <span className="text-terracotta"> *</span>

export default function SetPasswordForm({ token, mode }: { token: string; mode: 'reset' | 'activate' }) {
  const { submitted, error, pending, submit } = useAuthForm(setPassword)

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    submit(e.currentTarget)
  }

  if (submitted) {
    return (
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-olive/10">
          <svg className="h-6 w-6 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-lg font-bold text-gray-800 font-MonaSans mb-2">
          {mode === 'activate' ? 'Account activated' : 'Password updated'}
        </h2>
        <p className="text-gray-500 text-sm font-Montserrat mb-6">Your password has been set. You can now sign in.</p>
        <Link
          href="/partners/login"
          className="inline-block bg-olive text-white px-6 py-3 rounded-md font-semibold hover:bg-olive/90 transition-colors font-Montserrat"
        >
          Go to sign in
        </Link>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <div>
        <label htmlFor="sp-password" className={labelClasses}>New password<Required /></label>
        <input
          id="sp-password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className={inputClasses}
        />
        <p className="text-gray-400 text-xs font-Montserrat mt-1.5">At least 8 characters.</p>
      </div>
      <div>
        <label htmlFor="sp-confirm" className={labelClasses}>Confirm password<Required /></label>
        <input
          id="sp-confirm"
          name="confirmPassword"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className={inputClasses}
        />
      </div>
      <FormError message={error} />
      <button
        type="submit"
        disabled={pending}
        className="w-full bg-olive text-white py-3.5 rounded-md font-semibold hover:bg-olive/90 transition-colors font-Montserrat disabled:opacity-60 disabled:cursor-wait"
      >
        {pending ? 'Saving…' : mode === 'activate' ? 'Activate account' : 'Set new password'}
      </button>
    </form>
  )
}
