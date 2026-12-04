'use client'

import React, { useEffect, useState } from 'react'
import { siteTestimonials } from '@/lib/testimonials'

/** Background image for the partner auth brand panel. */
const BG_IMAGE =
  'https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/101'

const ROTATE_MS = 6500

/**
 * Right-hand brand panel on the partner auth pages: a photo background with a
 * rotating carousel of real client testimonials. Hidden below lg (the form goes
 * full width there).
 */
export default function PartnerAuthPanel() {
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
      className="relative hidden lg:flex items-end overflow-hidden bg-olive"
      style={{ backgroundImage: `url(${BG_IMAGE})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        className="absolute inset-0"
        style={{ background: 'linear-gradient(180deg, rgba(26,26,46,0.15) 0%, rgba(26,26,46,0.8) 100%)' }}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-2xl p-12 xl:p-16 text-white">
        <div className="font-Lora text-6xl leading-[0.4] text-white/50 mb-5" aria-hidden="true">
          &ldquo;
        </div>

        <figure key={index} className="animate-fade-in-up" aria-live="polite">
          <blockquote className="text-lg xl:text-2xl font-medium leading-relaxed font-MonaSans">
            {t.quote}
          </blockquote>
          <figcaption className="mt-6">
            <div className="font-bold font-Montserrat">{t.name}</div>
            <div className="text-sm text-white/75 font-Montserrat">{t.role}</div>
          </figcaption>
        </figure>

        {count > 1 && (
          <div className="mt-8 flex items-center justify-between gap-4">
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Choose testimonial">
              {siteTestimonials.map((item, i) => (
                <button
                  key={item.name}
                  type="button"
                  aria-label={`Show testimonial from ${item.name}`}
                  aria-current={i === index}
                  onClick={() => setIndex(i)}
                  className={`h-2 rounded-full transition-all ${
                    i === index ? 'w-5 bg-white' : 'w-2 bg-white/35 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
            <div className="flex gap-2 shrink-0">
              <button
                type="button"
                aria-label="Previous testimonial"
                onClick={() => go(-1)}
                className="w-10 h-10 flex items-center justify-center rounded-full border border-white/50 text-white text-xl leading-none hover:bg-white/15 hover:border-white/80 transition-colors"
              >
                &#8249;
              </button>
              <button
                type="button"
                aria-label="Next testimonial"
                onClick={() => go(1)}
                className="w-10 h-10 flex items-center justify-center rounded-full border border-white/50 text-white text-xl leading-none hover:bg-white/15 hover:border-white/80 transition-colors"
              >
                &#8250;
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}
