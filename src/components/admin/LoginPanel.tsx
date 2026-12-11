'use client'

import React, { useEffect, useState } from 'react'
import { siteTestimonials } from '@/lib/testimonials'

/**
 * Right-hand brand panel on the admin auth screens: a photo/brand background
 * with a rotating carousel of real client testimonials. Rendered on every admin
 * page by AuthChrome but shown only on auth screens (see admin.css).
 *
 * To change the background, edit PANEL_IMAGE_URL (empty = brand gradient).
 */
const PANEL_IMAGE_URL =
  'https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/158'

const ROTATE_MS = 6500

export function LoginPanel() {
  const count = siteTestimonials.length
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused || count <= 1) return
    const id = setInterval(() => setIndex((i) => (i + 1) % count), ROTATE_MS)
    return () => clearInterval(id)
  }, [paused, count])

  const go = (dir: number) => setIndex((i) => (i + dir + count) % count)

  const t = siteTestimonials[index]

  return (
    <aside
      className="zanga-login-panel"
      style={PANEL_IMAGE_URL ? { backgroundImage: `url(${PANEL_IMAGE_URL})` } : undefined}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="zanga-login-panel__overlay" aria-hidden="true" />

      <div className="zanga-login-panel__content">
        <figure className="zanga-login-panel__quote" key={index} aria-live="polite">
          <span className="zanga-login-panel__mark" aria-hidden="true">
            &ldquo;
          </span>
          <blockquote>{t.quote}</blockquote>
          <figcaption>
            <span className="zanga-login-panel__name">{t.name}</span>
            <span className="zanga-login-panel__role">{t.role}</span>
          </figcaption>
        </figure>

        {count > 1 && (
          <div className="zanga-login-panel__controls">
            <div className="zanga-login-panel__dots" role="tablist" aria-label="Choose testimonial">
              {siteTestimonials.map((item, i) => (
                <button
                  key={item.name}
                  type="button"
                  aria-label={`Show testimonial from ${item.name}`}
                  aria-current={i === index}
                  onClick={() => setIndex(i)}
                />
              ))}
            </div>
            <div className="zanga-login-panel__arrows">
              <button type="button" aria-label="Previous testimonial" onClick={() => go(-1)}>
                &#8249;
              </button>
              <button type="button" aria-label="Next testimonial" onClick={() => go(1)}>
                &#8250;
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}

export default LoginPanel
