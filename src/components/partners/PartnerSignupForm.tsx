'use client'

import React from 'react'
import { inputClasses, labelClasses, FormError, HoneypotField, PhoneField, SuccessMessage } from '@/components/modal/ModalFormFields'
import { registerPartner } from '@/partners/actions'
import { useAuthForm } from './useAuthForm'

const Required = () => <span className="text-terracotta"> *</span>

export default function PartnerSignupForm() {
  const { submitted, message, error, pending, submit } = useAuthForm(registerPartner)

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    submit(e.currentTarget)
  }

  if (submitted) {
    return <SuccessMessage title="Thanks for signing up" message={message || 'Your account is pending approval.'} />
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="su-first" className={labelClasses}>First name<Required /></label>
          <input id="su-first" name="firstName" type="text" required autoComplete="given-name" className={inputClasses} />
        </div>
        <div>
          <label htmlFor="su-last" className={labelClasses}>Last name<Required /></label>
          <input id="su-last" name="lastName" type="text" required autoComplete="family-name" className={inputClasses} />
        </div>
      </div>
      <div>
        <label htmlFor="su-email" className={labelClasses}>Email<Required /></label>
        <input id="su-email" name="email" type="email" required autoComplete="email" className={inputClasses} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <PhoneField id="su-phone" name="phone" label="Phone" defaultCountry="zm" />
        <div>
          <label htmlFor="su-country" className={labelClasses}>Country</label>
          <input id="su-country" name="country" type="text" autoComplete="country-name" className={inputClasses} />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="su-password" className={labelClasses}>Password<Required /></label>
          <input id="su-password" name="password" type="password" required minLength={8} autoComplete="new-password" className={inputClasses} />
          <p className="text-gray-400 text-xs font-Montserrat mt-1.5">At least 8 characters.</p>
        </div>
        <div>
          <label htmlFor="su-confirm" className={labelClasses}>Confirm password<Required /></label>
          <input id="su-confirm" name="confirmPassword" type="password" required minLength={8} autoComplete="new-password" className={inputClasses} />
        </div>
      </div>
      <HoneypotField />
      <FormError message={error} />
      <button
        type="submit"
        disabled={pending}
        className="w-full bg-olive text-white py-3.5 rounded-md font-semibold hover:bg-olive/90 transition-colors font-Montserrat disabled:opacity-60 disabled:cursor-wait"
      >
        {pending ? 'Creating account…' : 'Create partner account'}
      </button>
    </form>
  )
}
