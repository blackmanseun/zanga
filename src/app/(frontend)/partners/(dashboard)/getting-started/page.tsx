import React from 'react'
import { getDashboardPartner } from '@/partners/dashboardData'
import { getSection } from '@/partners/resourceSections'
import {
  ONBOARDING_PLAYLIST_ID,
  ONBOARDING_PLAYLIST_URL,
  ONBOARDING_VIDEOS,
} from '@/partners/onboardingVideos'

export const metadata = { title: 'Getting started — Partner dashboard' }
export const dynamic = 'force-dynamic'

const section = getSection('getting-started')

export default async function GettingStartedPage() {
  await getDashboardPartner() // auth gate

  return (
    <div>
      <div className="mb-6 max-w-2xl">
        <h2 className="font-MonaSans text-2xl font-bold text-gray-800">
          {section.cardTitle}: onboarding videos
        </h2>
        <p className="mt-2 font-Montserrat text-sm leading-relaxed text-gray-500">{section.intro}</p>
        <p className="mt-3 font-Montserrat text-xs text-gray-400">
          Use this when: you are logging in for the first time, or want a quick reminder of how
          something works.
        </p>
      </div>

      {/* Embedded playlist player */}
      <div className="mb-10 overflow-hidden rounded-2xl border border-gray-200 bg-black shadow-sm">
        <div className="relative aspect-video">
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/videoseries?list=${ONBOARDING_PLAYLIST_ID}`}
            title="Zanga Onboarding Videos"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      </div>

      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="font-MonaSans text-lg font-semibold text-gray-800">
          All videos ({ONBOARDING_VIDEOS.length})
        </h3>
        <a
          href={ONBOARDING_PLAYLIST_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 font-Montserrat text-sm font-semibold text-terracotta hover:underline"
        >
          Watch on YouTube →
        </a>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {ONBOARDING_VIDEOS.map((v, i) => (
          <a
            key={v.id}
            href={`https://www.youtube.com/watch?v=${v.id}&list=${ONBOARDING_PLAYLIST_ID}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group overflow-hidden rounded-xl border border-gray-200 bg-white transition-shadow hover:shadow-md"
          >
            <div className="relative aspect-video bg-gray-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
                loading="lazy"
              />
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black/60 text-white transition-transform group-hover:scale-110">
                  <svg className="h-6 w-6 translate-x-0.5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </span>
              </span>
              <span className="absolute left-2 top-2 rounded bg-black/70 px-1.5 py-0.5 font-Montserrat text-xs font-semibold text-white">
                {i + 1}
              </span>
            </div>
            <div className="p-4">
              <p className="font-Montserrat text-sm font-semibold leading-snug text-gray-800 transition-colors group-hover:text-terracotta">
                {v.title}
              </p>
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}
