import React from 'react'

/**
 * Zanga mark shown in the admin navigation (top-left, the step-nav "home" link).
 * Payload caps its .step-nav__home wrapper at 18×18px via @layer payload-default,
 * so the real sizing is done by the unlayered `.zanga-nav-logo` rule in
 * src/styles/admin.css (unlayered styles win over Payload's layered ones).
 */
export function Icon() {
  return <img src="/images/zanga-logo.svg" alt="Zanga" className="zanga-nav-logo" />
}

export default Icon
