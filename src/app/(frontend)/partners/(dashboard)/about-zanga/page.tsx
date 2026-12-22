import React from 'react'
import { getDashboardPartner } from '@/partners/dashboardData'
import { getSectionResources } from '@/partners/resourceLib'
import { getSection } from '@/partners/resourceSections'
import { ABOUT_ZANGA_ORDER, orderByTitles } from '@/partners/resourceLayout'
import ResourceSectionView from '@/components/partners/ResourceSectionView'

export const metadata = { title: 'About Zanga — Partner dashboard' }
export const dynamic = 'force-dynamic'

const section = getSection('about-zanga')

export default async function AboutZangaPage() {
  const { payload, user } = await getDashboardPartner()
  const resources = await getSectionResources(payload, user, section.category!)
  const ordered = orderByTitles(resources, ABOUT_ZANGA_ORDER)
  return <ResourceSectionView title={section.cardTitle} intro={section.intro} resources={ordered} />
}
