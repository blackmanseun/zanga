import React from 'react'

/**
 * Logo shown on the Payload admin login screen.
 * Uses the same Zanga mark the public site Header/Footer use.
 */
export function Logo() {
  return (
    <img
      src="/images/zanga-logo.svg"
      alt="Zanga"
      style={{ height: 64, width: 'auto' }}
    />
  )
}

export default Logo
