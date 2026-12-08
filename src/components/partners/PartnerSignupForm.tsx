'use client'

import React, { useState } from 'react'
import { inputClasses, labelClasses, FormError, HoneypotField, PhoneField, SuccessMessage } from '@/components/modal/ModalFormFields'
import { registerPartner } from '@/partners/actions'
import { useAuthForm } from './useAuthForm'

const Required = () => <span className="text-terracotta"> *</span>

export default function PartnerSignupForm() {
  const { submitted, message, error, pending, submit } = useAuthForm(registerPartner)
  const [isOrganization, setIsOrganization] = useState(false)

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    submit(e.currentTarget)
  }

  if (submitted) {
    return (
      <SuccessMessage
        title="Thanks for signing up"
        message={
          message ||
          'Your account is pending approval. Once it’s approved, we’ll email you a link to set your password and sign in.'
        }
      />
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label className="flex items-center gap-3 cursor-pointer select-none">
        {/* The checkbox carries the account type: present ("group") only when checked. */}
        <input
          type="checkbox"
          name="accountType"
          value="group"
          checked={isOrganization}
          onChange={(e) => setIsOrganization(e.target.checked)}
          className="peer sr-only"
        />
        <span
          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-olive/40 ${
            isOrganization ? 'border-olive bg-olive' : 'border-gray-300 bg-white'
          }`}
        >
          <svg
            viewBox="0 0 12 10"
            fill="none"
            stroke="white"
            strokeWidth={2}
            className={`h-2.5 w-2.5 transition-opacity ${isOrganization ? 'opacity-100' : 'opacity-0'}`}
          >
            <path d="M1 5l3.5 3.5L11 1" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <span className="font-Montserrat text-sm text-gray-700">I am registering as an organization</span>
      </label>

      {isOrganization && (
        <div>
          <label htmlFor="su-org" className={labelClasses}>Organization name<Required /></label>
          <input id="su-org" name="organisationName" type="text" required autoComplete="organization" className={inputClasses} />
          <p className="text-gray-400 text-xs font-Montserrat mt-1.5">
            Your coaches will be managed under this organization.
          </p>
        </div>
      )}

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
      <p className="text-gray-500 text-xs font-Montserrat">
        No password needed yet — once your account is approved, we’ll email you a secure link to set
        one and sign in.
      </p>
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
