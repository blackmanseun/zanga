'use client'

import React from 'react'
import { inputClasses, labelClasses, FormError, HoneypotField, SuccessMessage } from '@/components/modal/ModalFormFields'
import { requestPasswordReset } from '@/partners/actions'
import { useAuthForm } from './useAuthForm'

export default function RequestResetForm() {
  const { submitted, message, error, pending, submit } = useAuthForm(requestPasswordReset)

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    submit(e.currentTarget)
  }

  if (submitted) {
    return <SuccessMessage title="Check your email" message={message || 'If an account exists for that email, a reset link is on its way.'} />
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="rr-email" className={labelClasses}>Email</label>
        <input id="rr-email" name="email" type="email" required autoComplete="email" className={inputClasses} />
      </div>
      <HoneypotField />
      <FormError message={error} />
      <button
        type="submit"
        disabled={pending}
        className="w-full bg-olive text-white py-3.5 rounded-md font-semibold hover:bg-olive/90 transition-colors font-Montserrat disabled:opacity-60 disabled:cursor-wait"
      >
        {pending ? 'Sending…' : 'Send reset link'}
      </button>
    </form>
  )
}
