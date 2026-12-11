'use client'

import React from 'react'
import { LoginPanel } from './LoginPanel'

/**
 * Admin provider (admin.components.providers) that renders the brand panel on
 * every admin page. The panel is hidden by CSS unless an auth screen is showing
 * (see `.zanga-login-panel` / `body:has(.template-minimal)` in admin.css), so it
 * appears on login, forgot, reset, create-first-user, verify, unauthorized and
 * logout — every screen that uses Payload's minimal auth template — and never on
 * the authenticated admin.
 */
export function AuthChrome({ children }: { children?: React.ReactNode }) {
  return (
    <React.Fragment>
      {children}
      <LoginPanel />
    </React.Fragment>
  )
}

export default AuthChrome
