import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

/**
 * The single "Resources" tab was replaced by four section pages (Getting
 * started, About Zanga, Assessments & Analytics, Marketing Resources). Keep this
 * path working by sending any old link to the first section.
 */
export default function PartnerResourcesRedirect() {
  redirect('/partners/getting-started')
}
