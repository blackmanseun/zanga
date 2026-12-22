/**
 * The Zanga onboarding YouTube playlist, surfaced on the Getting started page.
 * Video ids + titles are baked in (the playlist is stable and YouTube's public
 * playlist RSS no longer returns entries); refresh this list if the playlist
 * changes. Order matches the playlist.
 */
export const ONBOARDING_PLAYLIST_ID = 'PL9iztfRXu7hIq6Z6UEfMzm68-6Ly-tFBW'
export const ONBOARDING_PLAYLIST_URL = `https://www.youtube.com/playlist?list=${ONBOARDING_PLAYLIST_ID}`

export type OnboardingVideo = { id: string; title: string }

export const ONBOARDING_VIDEOS: OnboardingVideo[] = [
  { id: 'qRsXXV0jZBk', title: 'Self Enrolment E-Learning' },
  { id: '-904359Xm3s', title: 'How to Generate Reports in a 360 Feedback Campaign' },
  { id: '7uFm1jJKucE', title: 'How to Sign up to the Zanga Business Partner Portal' },
  { id: 'XGUjX7Eq33I', title: 'French 360 Feedback Guide for Raters' },
  { id: 'OQ43tOJzSNY', title: 'French 360 Feedback Guide for Subjects' },
  { id: 'AT28WsI6UrA', title: 'French Self Assessment Guide' },
  { id: '3iG3ZfMSVAQ', title: 'Zanga Metrics Survey Demo' },
  { id: '_0uMEPr6TjA', title: 'Zanga — 360 Feedback Guide for Subjects' },
  { id: 'JTyggT9-uFo', title: 'Zanga — eLearning Group Analyst' },
  { id: 'QfSBFMyFuTU', title: 'Zanga — 360 Feedback Guide for Raters' },
  { id: '88AIHo59QJI', title: 'Zanga Self Assessment Guide' },
]
