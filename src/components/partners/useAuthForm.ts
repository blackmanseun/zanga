'use client'

import { useState, useTransition } from 'react'
import type { AuthResult } from '@/partners/actions'

/** Submits a partner auth form and tracks pending / error / success-message state. */
export function useAuthForm(action: (formData: FormData) => Promise<AuthResult>) {
  const [submitted, setSubmitted] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [pending, startTransition] = useTransition()

  const submit = (form: HTMLFormElement) => {
    setError('')
    const formData = new FormData(form)
    startTransition(async () => {
      try {
        const result = await action(formData)
        if (result.ok) {
          setMessage(result.message ?? '')
          setSubmitted(true)
        } else {
          setError(result.error)
        }
      } catch {
        setError('We couldn’t reach the server. Please check your connection and try again.')
      }
    })
  }

  return { submitted, message, error, pending, submit }
}
