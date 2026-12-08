/**
 * Bulk-import an organization's coaches from a CSV, mapped to that group.
 *
 * Unlike importPartners (which creates already-approved migrated individuals),
 * coaches are created with status 'pending' and source 'group' — Zanga reviews
 * each one, and on approval the partner is emailed a one-time activation link to
 * set their password (the Partners afterChange hook). No passwords or emails are
 * sent by this script.
 *
 * CSV columns (header row required):
 *   First Name, Last Name, Email, Cell, Address, City, Country
 *
 * Run (loads .env, config and tsconfig paths via Payload's runner):
 *   npx payload run src/scripts/importCoaches.ts <group-email-or-id> ./coaches.csv
 *
 * Re-running is safe: existing emails are skipped, not duplicated.
 */
import { readFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import { getPayload } from 'payload'
import config from '@payload-config'
import { parseCsv } from '../lib/csv'

const args = process.argv.slice(2)
const csvPath = args.find((a) => a.toLowerCase().endsWith('.csv')) || process.env.COACHES_CSV
const groupRef =
  process.env.GROUP ||
  args.find((a) => a !== csvPath && (a.includes('@') || /^[a-f0-9]{24}$/i.test(a)))

async function main() {
  if (!csvPath || !groupRef) {
    console.error(
      'Usage: npx payload run src/scripts/importCoaches.ts <group-email-or-id> <path-to.csv>',
    )
    process.exitCode = 1
    return
  }

  const payload = await getPayload({ config })

  // Resolve the group (organization) this import belongs to.
  type GroupDoc = { id: string; accountType?: string; organisationName?: string; email?: string }
  let group: GroupDoc | null = null
  try {
    if (groupRef.includes('@')) {
      const res = await payload.find({
        collection: 'partners',
        where: { email: { equals: groupRef.toLowerCase() } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      })
      group = (res.docs[0] as unknown as GroupDoc) ?? null
    } else {
      group = (await payload.findByID({
        collection: 'partners',
        id: groupRef,
        depth: 0,
        overrideAccess: true,
      })) as unknown as GroupDoc
    }
  } catch {
    group = null
  }

  if (!group) {
    console.error(`No partner found for group "${groupRef}".`)
    process.exitCode = 1
    return
  }
  if (group.accountType !== 'group') {
    console.error(
      `Partner "${group.email ?? groupRef}" is not an organization (accountType=${group.accountType}). ` +
        'Set it to Group first, then re-run.',
    )
    process.exitCode = 1
    return
  }

  const records = parseCsv(readFileSync(csvPath, 'utf8'))
  console.log(
    `Importing ${records.length} coach row(s) into "${group.organisationName ?? group.email}" (${group.id})`,
  )

  let created = 0
  let skipped = 0
  let failed = 0

  for (const r of records) {
    const email = (r['email'] || '').toLowerCase()
    const firstName = r['first name'] || ''
    const lastName = r['last name'] || ''
    if (!email || !firstName || !lastName) {
      console.warn(`  skip (missing name/email): ${JSON.stringify(r)}`)
      skipped++
      continue
    }

    try {
      const existing = await payload.find({
        collection: 'partners',
        where: { email: { equals: email } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      })
      if (existing.docs.length) {
        console.log(`  skip (exists): ${email}`)
        skipped++
        continue
      }

      await payload.create({
        collection: 'partners',
        overrideAccess: true,
        data: {
          firstName,
          lastName,
          email,
          phone: r['cell'] || undefined,
          address: r['address'] || undefined,
          city: r['city'] || undefined,
          country: r['country'] || undefined,
          accountType: 'individual',
          group: group.id,
          // Random placeholder — coach sets their own via the activation link on approval.
          password: randomBytes(32).toString('hex'),
          status: 'pending',
          source: 'group',
        },
      })
      created++
      console.log(`  created (pending): ${email}`)
    } catch (error) {
      failed++
      console.error(`  FAILED: ${email}`, error instanceof Error ? error.message : error)
    }
  }

  console.log(`\nDone. created=${created} skipped=${skipped} failed=${failed}`)
  console.log('Coaches are pending — approve them in the Zanga portal to send their activation emails.')
}

try {
  await main()
} catch (e) {
  console.error(e)
  process.exitCode = 1
}
