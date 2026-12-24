'use client'

import React, { useState, useTransition } from 'react'
import { inputClasses, labelClasses, FormError, HoneypotField, PhoneField, SuccessMessage } from '@/components/modal/ModalFormFields'
import {
  startPartnerSignup,
  completePartnerSignup,
  resendPartnerSignupCode,
} from '@/partners/actions'
import TurnstileWidget from './TurnstileWidget'

const Required = () => <span className="text-terracotta"> *</span>

const captchaEnabled = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY)

export default function PartnerSignupForm() {
  const [step, setStep] = useState<'details' | 'code' | 'done'>('details')
  const [isOrganization, setIsOrganization] = useState(false)
  const [token, setToken] = useState('')
  const [code, setCode] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [pending, startTransition] = useTransition()

  // Turnstile token gates the step-1 button; bump resetKey to fetch a fresh one.
  const [captchaToken, setCaptchaToken] = useState<string | null>(null)
  const [captchaReset, setCaptchaReset] = useState(0)

  const handleDetailsSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      try {
        const result = await startPartnerSignup(formData)
        if (result.ok) {
          setToken(result.token)
          setMessage(result.message ?? '')
          setCode('')
          setStep('code')
        } else {
          setError(result.error)
          // A used/expired Turnstile token can't be reused — get a fresh one.
          setCaptchaToken(null)
          setCaptchaReset((n) => n + 1)
        }
      } catch {
        setError('We couldn’t reach the server. Please check your connection and try again.')
      }
    })
  }

  const handleCodeSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    const formData = new FormData()
    formData.set('token', token)
    formData.set('code', code)
    startTransition(async () => {
      try {
        const result = await completePartnerSignup(formData)
        if (result.ok) {
          setMessage(result.message ?? '')
          setStep('done')
        } else {
          setError(result.error)
        }
      } catch {
        setError('We couldn’t reach the server. Please check your connection and try again.')
      }
    })
  }

  const handleResend = () => {
    setError('')
    const formData = new FormData()
    formData.set('token', token)
    startTransition(async () => {
      try {
        const result = await resendPartnerSignupCode(formData)
        if (result.ok) {
          setToken(result.token)
          setMessage(result.message ?? '')
        } else {
          setError(result.error)
        }
      } catch {
        setError('We couldn’t reach the server. Please check your connection and try again.')
      }
    })
  }

  const startOver = () => {
    setStep('details')
    setToken('')
    setCode('')
    setMessage('')
    setError('')
    setCaptchaToken(null)
    setCaptchaReset((n) => n + 1)
  }

  if (step === 'done') {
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

  if (step === 'code') {
    return (
      <form onSubmit={handleCodeSubmit} className="space-y-4">
        <div>
          <h3 className="font-MonaSans text-lg font-bold text-gray-900">Check your email</h3>
          <p className="mt-1 font-Montserrat text-sm text-gray-500">
            {message || 'Enter the 6-digit code we emailed you to finish creating your account.'}
          </p>
        </div>
        <div>
          <label htmlFor="su-code" className={labelClasses}>Verification code<Required /></label>
          <input
            id="su-code"
            name="code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]*"
            maxLength={6}
            required
            autoFocus
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            className={`${inputClasses} text-center text-2xl font-semibold tracking-[0.5em]`}
          />
        </div>
        <FormError message={error} />
        <button
          type="submit"
          disabled={pending || code.length !== 6}
          className="w-full bg-olive text-white py-3.5 rounded-md font-semibold hover:bg-olive/90 transition-colors font-Montserrat disabled:opacity-60 disabled:cursor-wait"
        >
          {pending ? 'Verifying…' : 'Verify & create account'}
        </button>
        <div className="flex items-center justify-between text-sm font-Montserrat">
          <button
            type="button"
            onClick={handleResend}
            disabled={pending}
            className="text-olive hover:underline disabled:opacity-60"
          >
            Resend code
          </button>
          <button
            type="button"
            onClick={startOver}
            disabled={pending}
            className="text-gray-500 hover:text-gray-700 disabled:opacity-60"
          >
            Use a different email
          </button>
        </div>
      </form>
    )
  }

  return (
    <form onSubmit={handleDetailsSubmit} className="space-y-4">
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
      {captchaEnabled && (
        <TurnstileWidget onToken={setCaptchaToken} resetKey={captchaReset} />
      )}
      <FormError message={error} />
      <button
        type="submit"
        disabled={pending || (captchaEnabled && !captchaToken)}
        className="w-full bg-olive text-white py-3.5 rounded-md font-semibold hover:bg-olive/90 transition-colors font-Montserrat disabled:opacity-60 disabled:cursor-wait"
      >
        {pending ? 'Sending code…' : 'Continue'}
      </button>
    </form>
  )
}
