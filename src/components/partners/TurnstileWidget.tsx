'use client'

import React, { useEffect, useRef } from 'react'

/**
 * Cloudflare Turnstile CAPTCHA widget. Renders nothing when
 * NEXT_PUBLIC_TURNSTILE_SITE_KEY is unset (local dev) — the server verification
 * (src/lib/turnstile.ts) is skipped in that case too, so the flow still works.
 *
 * The widget injects a hidden `cf-turnstile-response` input into its container;
 * placed inside a form, that token rides along in the submitted FormData. The
 * onToken callback is also fired so the caller can gate its submit button, and
 * bumping `resetKey` fetches a fresh token (a token is single-use).
 */

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

type TurnstileApi = {
  render: (
    el: HTMLElement,
    opts: {
      sitekey: string
      callback?: (token: string) => void
      'error-callback'?: () => void
      'expired-callback'?: () => void
      theme?: 'light' | 'dark' | 'auto'
    },
  ) => string
  reset: (id?: string) => void
  remove: (id?: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

let scriptPromise: Promise<void> | null = null
function loadTurnstile(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve()
  if (window.turnstile) return Promise.resolve()
  if (scriptPromise) return scriptPromise
  scriptPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT_SRC
    script.async = true
    script.defer = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Turnstile failed to load'))
    document.head.appendChild(script)
  })
  return scriptPromise
}

export default function TurnstileWidget({
  onToken,
  resetKey = 0,
  className,
}: {
  onToken?: (token: string | null) => void
  resetKey?: number
  className?: string
}) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
  const containerRef = useRef<HTMLDivElement>(null)
  const widgetId = useRef<string | null>(null)
  // Keep the latest callback without re-rendering the widget on every parent render.
  const onTokenRef = useRef(onToken)
  onTokenRef.current = onToken

  useEffect(() => {
    if (!siteKey) return
    let cancelled = false
    loadTurnstile()
      .then(() => {
        if (cancelled || !containerRef.current || !window.turnstile || widgetId.current) return
        widgetId.current = window.turnstile.render(containerRef.current, {
          sitekey: siteKey,
          theme: 'light',
          callback: (token) => onTokenRef.current?.(token),
          'error-callback': () => onTokenRef.current?.(null),
          'expired-callback': () => onTokenRef.current?.(null),
        })
      })
      .catch(() => onTokenRef.current?.(null))
    return () => {
      cancelled = true
      if (widgetId.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetId.current)
        } catch {
          /* ignore */
        }
        widgetId.current = null
      }
    }
  }, [siteKey])

  // Fetch a fresh token when asked (e.g. after a failed submit — tokens are single-use).
  useEffect(() => {
    if (resetKey > 0 && widgetId.current && window.turnstile) {
      window.turnstile.reset(widgetId.current)
      onTokenRef.current?.(null)
    }
  }, [resetKey])

  if (!siteKey) return null
  return <div ref={containerRef} className={className} />
}
