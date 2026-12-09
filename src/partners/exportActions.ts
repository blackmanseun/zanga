'use server'

import { getPayload, type Payload } from 'payload'
import { headers as nextHeaders } from 'next/headers'
import config from '@payload-config'

async function getAdminPayload(): Promise<Payload | null> {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await nextHeaders() })
  if (!user || user.collection !== 'users' || (user as { role?: string }).role !== 'admin') {
    return null
  }
  return payload
}

export type ExportResult = { ok: true; csv: string; filename: string } | { ok: false; error: string }

type Cell = string | number | null | undefined

function toCsv(headers: string[], rows: Cell[][]): string {
  const esc = (v: Cell) => {
    const s = v === null || v === undefined ? '' : String(v)
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const lines = [headers.map(esc).join(',')]
  for (const r of rows) lines.push(r.map(esc).join(','))
  return lines.join('\r\n')
}

const today = () => new Date().toISOString().slice(0, 10)
const str = (v: unknown) => (v === null || v === undefined ? '' : String(v))
const date = (v: unknown) => {
  if (!v) return ''
  const d = new Date(v as string)
  return isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10)
}

/** Export all individual partners as CSV. */
export async function exportPartnersCsv(): Promise<ExportResult> {
  const payload = await getAdminPayload()
  if (!payload) return { ok: false, error: 'You must be signed in as an admin to do that.' }
  try {
    const { docs } = await payload.find({
      collection: 'partners',
      where: { accountType: { equals: 'individual' } },
      sort: 'label',
      limit: 100000,
      depth: 1,
      overrideAccess: true,
    })
    const rows: Cell[][] = (docs as unknown as Record<string, unknown>[]).map((d) => {
      const group = d.group
      const orgName =
        group && typeof group === 'object'
          ? str((group as { organisationName?: string; label?: string; email?: string }).organisationName ||
              (group as { label?: string }).label ||
              (group as { email?: string }).email)
          : ''
      return [
        str(d.firstName),
        str(d.lastName),
        str(d.email),
        str(d.phone),
        str(d.address),
        str(d.city),
        str(d.country),
        orgName,
        str(d.status),
        str(d.source),
        date(d.createdAt),
      ]
    })
    const csv = toCsv(
      ['First name', 'Last name', 'Email', 'Phone', 'Address', 'City', 'Country', 'Organization', 'Status', 'Source', 'Created'],
      rows,
    )
    return { ok: true, csv, filename: `partners-${today()}.csv` }
  } catch (error) {
    console.error('Export partners failed', error)
    return { ok: false, error: 'Could not export partners.' }
  }
}

/** Export all organizations (group accounts) as CSV, with coach counts. */
export async function exportOrganizationsCsv(): Promise<ExportResult> {
  const payload = await getAdminPayload()
  if (!payload) return { ok: false, error: 'You must be signed in as an admin to do that.' }
  try {
    const { docs } = await payload.find({
      collection: 'partners',
      where: { accountType: { equals: 'group' } },
      sort: 'label',
      limit: 100000,
      depth: 0,
      overrideAccess: true,
    })

    const counts = new Map<string, number>()
    const coaches = await payload.find({
      collection: 'partners',
      where: { and: [{ accountType: { equals: 'individual' } }, { group: { exists: true } }] },
      limit: 100000,
      depth: 0,
      overrideAccess: true,
    })
    for (const c of coaches.docs as { group?: string | { id: string } | null }[]) {
      const gid = typeof c.group === 'object' ? c.group?.id : c.group
      if (gid) counts.set(String(gid), (counts.get(String(gid)) || 0) + 1)
    }

    const rows: Cell[][] = (docs as unknown as Record<string, unknown>[]).map((d) => [
      str(d.organisationName) || str(d.label),
      str(d.firstName),
      str(d.lastName),
      str(d.email),
      str(d.phone),
      str(d.address),
      str(d.city),
      str(d.country),
      counts.get(String(d.id)) || 0,
      str(d.status),
      str(d.source),
      date(d.createdAt),
    ])
    const csv = toCsv(
      ['Organisation', 'Contact first name', 'Contact last name', 'Email', 'Phone', 'Address', 'City', 'Country', 'Coaches', 'Status', 'Source', 'Created'],
      rows,
    )
    return { ok: true, csv, filename: `organizations-${today()}.csv` }
  } catch (error) {
    console.error('Export organizations failed', error)
    return { ok: false, error: 'Could not export organizations.' }
  }
}

/** Export all partner applications as CSV. */
export async function exportPartnerApplicationsCsv(): Promise<ExportResult> {
  const payload = await getAdminPayload()
  if (!payload) return { ok: false, error: 'You must be signed in as an admin to do that.' }
  try {
    const { docs } = await payload.find({
      collection: 'partner-applications',
      sort: '-createdAt',
      limit: 100000,
      depth: 0,
      overrideAccess: true,
    })
    const rows: Cell[][] = (docs as unknown as Record<string, unknown>[]).map((d) => [
      str(d.fullName),
      str(d.email),
      str(d.jobTitle),
      str(d.location),
      str(d.service),
      Array.isArray(d.partnershipTypes) ? (d.partnershipTypes as string[]).join('; ') : str(d.partnershipTypes),
      str(d.status),
      date(d.createdAt),
    ])
    const csv = toCsv(
      ['Full name', 'Email', 'Job title', 'Location', 'Service', 'Partnership types', 'Status', 'Created'],
      rows,
    )
    return { ok: true, csv, filename: `partner-applications-${today()}.csv` }
  } catch (error) {
    console.error('Export partner applications failed', error)
    return { ok: false, error: 'Could not export partner applications.' }
  }
}

/** Export all demo requests as CSV. */
export async function exportDemoRequestsCsv(): Promise<ExportResult> {
  const payload = await getAdminPayload()
  if (!payload) return { ok: false, error: 'You must be signed in as an admin to do that.' }
  try {
    const { docs } = await payload.find({
      collection: 'demo-requests',
      sort: '-createdAt',
      limit: 100000,
      depth: 0,
      overrideAccess: true,
    })
    const rows: Cell[][] = (docs as unknown as Record<string, unknown>[]).map((d) => [
      str(d.fullName),
      str(d.email),
      str(d.phone),
      str(d.jobTitle),
      str(d.location),
      str(d.explore),
      str(d.organisationSize),
      str(d.message),
      str(d.status),
      date(d.createdAt),
    ])
    const csv = toCsv(
      ['Full name', 'Email', 'Phone', 'Job title', 'Location', 'Explore', 'Organisation size', 'Message', 'Status', 'Created'],
      rows,
    )
    return { ok: true, csv, filename: `demo-requests-${today()}.csv` }
  } catch (error) {
    console.error('Export demo requests failed', error)
    return { ok: false, error: 'Could not export demo requests.' }
  }
}
