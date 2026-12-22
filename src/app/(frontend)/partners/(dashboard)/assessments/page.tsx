import React from 'react'
import { getDashboardPartner } from '@/partners/dashboardData'
import { getSectionResources } from '@/partners/resourceLib'
import { getSection } from '@/partners/resourceSections'
import { ASSESSMENTS_LAYOUT, groupResources } from '@/partners/resourceLayout'
import ResourceGroupedView from '@/components/partners/ResourceGroupedView'

export const metadata = { title: 'Assessments & Analytics — Partner dashboard' }
export const dynamic = 'force-dynamic'

const section = getSection('assessments')

export default async function AssessmentsPage() {
  const { payload, user } = await getDashboardPartner()
  const resources = await getSectionResources(payload, user, section.category!)
  const groups = groupResources(resources, ASSESSMENTS_LAYOUT)
  return <ResourceGroupedView title={section.cardTitle} intro={section.intro} groups={groups} />
}
