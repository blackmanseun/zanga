import React from 'react'

/**
 * Heading shown on the admin login page above the email/password form
 * (admin.components.beforeLogin). Part of the split-screen login design — the
 * left column. Renders only on the login page.
 */
export function LoginHeading() {
  return (
    <div className="zanga-login-heading">
      <h1>Welcome back</h1>
      <p>Sign in to the Zanga portal.</p>
    </div>
  )
}

export default LoginHeading
