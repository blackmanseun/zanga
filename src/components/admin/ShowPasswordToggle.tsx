'use client'

import React, { useEffect } from 'react'

/**
 * Adds a show/hide eye toggle to the admin login password field.
 *
 * Payload renders its own login form, so we can't add a React button to its
 * password input directly. This component is registered in
 * `admin.components.beforeLogin`, which mounts ONLY on the login screen, so on
 * mount it finds the password input and attaches a toggle button imperatively.
 * Styled in admin.css as `.zanga-pw-toggle`.
 */
const EYE =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>'
const EYE_OFF =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>'

export function ShowPasswordToggle() {
  useEffect(() => {
    let cancelled = false

    let positionButton: (() => void) | null = null

    const attach = (input: HTMLInputElement): boolean => {
      const wrapper = input.parentElement
      if (!wrapper || wrapper.querySelector('.zanga-pw-toggle')) return true

      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'zanga-pw-toggle'
      button.setAttribute('aria-label', 'Show password')
      button.setAttribute('aria-pressed', 'false')
      button.innerHTML = EYE

      button.addEventListener('click', () => {
        const show = input.type === 'password'
        input.type = show ? 'text' : 'password'
        button.innerHTML = show ? EYE_OFF : EYE
        button.setAttribute('aria-label', show ? 'Hide password' : 'Show password')
        button.setAttribute('aria-pressed', String(show))
      })

      // The wrapper also holds the label, so centre the button on the input's
      // box (measured from the wrapper, which we make the positioning parent)
      // rather than on the whole wrapper.
      positionButton = () => {
        button.style.top = `${input.offsetTop + input.offsetHeight / 2}px`
        button.style.right = `${wrapper.offsetWidth - (input.offsetLeft + input.offsetWidth)}px`
      }

      input.classList.add('zanga-pw-input')
      wrapper.classList.add('zanga-pw-field')
      wrapper.appendChild(button)
      positionButton()
      window.addEventListener('resize', positionButton)
      return true
    }

    const find = (): HTMLInputElement | null =>
      document.querySelector<HTMLInputElement>(
        'form input#field-password, form input[type="password"]',
      )

    const existing = find()
    if (existing) {
      attach(existing)
      return
    }

    // The form may mount a tick after this component; watch for it briefly.
    const observer = new MutationObserver(() => {
      if (cancelled) return
      const input = find()
      if (input && attach(input)) observer.disconnect()
    })
    observer.observe(document.body, { childList: true, subtree: true })

    return () => {
      cancelled = true
      observer.disconnect()
      if (positionButton) window.removeEventListener('resize', positionButton)
    }
  }, [])

  return null
}

export default ShowPasswordToggle
