/**
 * The four partner-portal resource sections. Single source of truth for the
 * sidebar nav, the Overview signpost cards and each section page (title, intro,
 * and the CMS `category` the page fetches). Copy is transcribed from the
 * client's microsite content. Getting started has no `category` — it is the
 * onboarding video page (see onboardingVideos.ts).
 */
export type ResourceSectionSlug = 'getting-started' | 'about-zanga' | 'assessments' | 'marketing'

export type ResourceSection = {
  slug: ResourceSectionSlug
  href: string
  /** Short label for the sidebar. */
  navLabel: string
  /** Fuller title for the Overview card and the page heading. */
  cardTitle: string
  /** One-line signpost shown on the Overview card. */
  signpost: string
  /** Intro paragraph shown at the top of the section page. */
  intro: string
  /** CMS category to fetch; omitted for the video-only Getting started section. */
  category?: string
}

export const RESOURCE_SECTIONS: ResourceSection[] = [
  {
    slug: 'getting-started',
    href: '/partners/getting-started',
    navLabel: 'Getting started',
    cardTitle: 'Getting started',
    signpost: 'Short videos that show you around the portal and how to use it.',
    intro:
      'A short video series that walks you through the partner portal and how to make the most of it. Start here if you are new, or come back whenever you need a refresher.',
  },
  {
    slug: 'about-zanga',
    href: '/partners/about-zanga',
    navLabel: 'About Zanga',
    cardTitle: 'About Zanga African Metrics',
    signpost: "Who we are, what we offer and how we protect your clients' data.",
    intro:
      "Your clients may ask who is behind the tools. This section helps you answer clearly: where Zanga comes from, how our approach works and how we protect their people's data.",
    category: 'About Zanga African Metrics',
  },
  {
    slug: 'assessments',
    href: '/partners/assessments',
    navLabel: 'Assessments',
    cardTitle: 'Assessments & Analytics',
    signpost:
      'Set up, run and debrief the Leadership Competency Assessment and Zanga 360 Feedback to Manager.',
    intro:
      'An assessment is most useful when someone helps the user understand what it means. This section supports you at each stage: setting up an assessment, helping participants and raters complete it, and running a debrief that leads to a clear development plan.',
    category: 'Assessments & Analytics',
  },
  {
    slug: 'marketing',
    href: '/partners/marketing',
    navLabel: 'Marketing',
    cardTitle: 'Marketing Resources',
    signpost:
      'Briefs, sample reports, pricing and client stories to help you show clients how you can support them with Zanga.',
    intro:
      'Most clients come to you with a concern, not a product in mind. These materials help you start with that concern, show what the reports look like and share examples from similar organisations.',
    category: 'Marketing Resources',
  },
]

export const getSection = (slug: ResourceSectionSlug): ResourceSection =>
  RESOURCE_SECTIONS.find((s) => s.slug === slug) as ResourceSection
