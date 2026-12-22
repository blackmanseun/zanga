'use client'

import React, { useEffect } from 'react'
import { driver, type DriveStep } from 'driver.js'
import 'driver.js/dist/driver.css'

const SEEN_KEY = 'zanga-portal-tour-seen-v2'
export const START_TOUR_EVENT = 'zanga:start-portal-tour'

/** Dispatches the event PortalTour listens for — used by the "Take a tour" button. */
export function startPortalTour() {
  window.dispatchEvent(new Event(START_TOUR_EVENT))
}

/** A button that (re)starts the guided tour. */
export function TakeTourButton({ className = '' }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={startPortalTour}
      className={
        className ||
        'inline-flex shrink-0 items-center gap-1.5 rounded-full border border-terracotta/40 px-4 py-2 font-Montserrat text-xs font-semibold text-terracotta transition-colors hover:bg-terracotta/5'
      }
    >
      <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="9" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 9l5 3-5 3V9z" />
      </svg>
      Take a tour
    </button>
  )
}

// Every possible step. Element steps are filtered to those actually on screen, so
// the tour adapts to account type (Coaches) and viewport (sidebar hidden on mobile).
const ALL_STEPS: DriveStep[] = [
  {
    popover: {
      title: 'Welcome to your partner portal 👋',
      description:
        'This is your home for everything you need as a Zanga partner. Here’s a quick tour of where to find things — it takes about 20 seconds.',
    },
  },
  {
    element: '[data-tour="tour-sidebar"]',
    popover: {
      title: 'Your navigation',
      description:
        'The sidebar is how you move around — Overview, your resource sections, the Shop and your Orders.',
      side: 'right',
      align: 'start',
    },
  },
  {
    element: '[data-tour="tour-nav-getting-started"]',
    popover: {
      title: 'Start here',
      description:
        'Getting started has short onboarding videos that walk you through the portal. About Zanga, Assessments and Marketing hold your guides and sales materials.',
      side: 'right',
      align: 'center',
    },
  },
  {
    element: '[data-tour="tour-explore"]',
    popover: {
      title: 'Jump straight in',
      description:
        'Or reach everything from here — each resource section, the shop and your orders, one click away.',
      side: 'top',
      align: 'center',
    },
  },
  {
    element: '[data-tour="tour-nav-shop"]',
    popover: {
      title: 'Shop',
      description: 'Browse and buy the tools and assessments available to you, by category.',
      side: 'right',
      align: 'center',
    },
  },
  {
    element: '[data-tour="tour-nav-orders"]',
    popover: {
      title: 'Orders',
      description: 'Review your purchases and download your files any time.',
      side: 'right',
      align: 'center',
    },
  },
  {
    element: '[data-tour="tour-nav-coaches"]',
    popover: {
      title: 'Coaches',
      description: 'Manage the coaches under your organization and track their status.',
      side: 'right',
      align: 'center',
    },
  },
  {
    element: '[data-tour="tour-account"]',
    popover: {
      title: 'Your account',
      description: 'Open your profile, check your account status, or sign out from here.',
      side: 'bottom',
      align: 'end',
    },
  },
  {
    popover: {
      title: 'You’re all set 🎉',
      description:
        'Explore at your own pace. You can replay this tour any time from the “Take a tour” button on this page.',
    },
  },
]

/** An element step counts only when its target exists and is visible. */
function isUsable(step: DriveStep): boolean {
  if (!step.element) return true
  const el = document.querySelector(step.element as string) as HTMLElement | null
  return Boolean(el && el.offsetParent !== null)
}

export default function PortalTour() {
  useEffect(() => {
    const run = (force: boolean) => {
      let seen = false
      try {
        seen = localStorage.getItem(SEEN_KEY) === '1'
      } catch {
        // storage blocked — treat as unseen for auto-run
      }
      if (!force && seen) return

      const steps = ALL_STEPS.filter(isUsable)
      const markSeen = () => {
        try {
          localStorage.setItem(SEEN_KEY, '1')
        } catch {
          // ignore
        }
      }

      const d = driver({
        showProgress: true,
        allowClose: true,
        overlayColor: '#1A1A2E',
        overlayOpacity: 0.6,
        popoverClass: 'zanga-tour',
        nextBtnText: 'Next',
        prevBtnText: 'Back',
        doneBtnText: 'Done',
        steps,
        onDestroyed: markSeen,
      })
      d.drive()
    }

    // Let the dashboard lay out (fonts, sidebar) before spotlighting.
    const timer = window.setTimeout(() => run(false), 600)
    const onStart = () => run(true)
    window.addEventListener(START_TOUR_EVENT, onStart)

    return () => {
      window.clearTimeout(timer)
      window.removeEventListener(START_TOUR_EVENT, onStart)
    }
  }, [])

  return null
}
