/**
 * One-off migration: import existing partners from the client's CSV, then email
 * each a one-time activation link to set their own password. No plaintext
 * passwords are ever created or sent.
 *
 * CSV columns (header row required):
 *   First Name, Last Name, Email, Cell, Address, City, Country
 *
 * Imported partners are created with status 'approved' and source 'migrated', so
 * they can sign in as soon as they activate.
 *
 * Run (loads .env, config and tsconfig paths via Payload's runner):
 *   npx payload run src/scripts/importPartners.ts ./partners.csv
 *
 * Re-running is safe: existing emails are skipped, not duplicated. Activation
 * emails only send when Brevo is configured; otherwise the link is logged.
 */
import { readFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import { getPayload } from 'payload'
import config from '@payload-config'
import { sendActivationEmail } from '../email/partnerEmails'
import { partnerUrl } from '../lib/siteUrl'

const ACTIVATION_EXPIRATION_MS = 7 * 24 * 60 * 60 * 1000 // 7 days
const activationLink = (token: string) => partnerUrl(`/partners/activate/${token}`)

/** Minimal RFC-4180-ish CSV parser: handles quoted fields, embedded commas, and CRLF. */
function parseCsv(input: string): Record<string, string>[] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let inQuotes = false
  const text = input.replace(/^﻿/, '') // strip BOM

  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++ } else inQuotes = false
      } else field += c
    } else if (c === '"') inQuotes = true
    else if (c === ',') { row.push(field); field = '' }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++
      row.push(field); field = ''
      if (row.some((v) => v.trim() !== '')) rows.push(row)
      row = []
    } else field += c
  }
  if (field !== '' || row.length) { row.push(field); if (row.some((v) => v.trim() !== '')) rows.push(row) }

  if (!rows.length) return []
  const headers = rows[0].map((h) => h.trim().toLowerCase())
  return rows.slice(1).map((cols) => {
    const record: Record<string, string> = {}
    headers.forEach((h, idx) => { record[h] = (cols[idx] ?? '').trim() })
    return record
  })
}

async function main() {
  const csvPath = process.argv.find((a) => a.toLowerCase().endsWith('.csv')) || process.env.PARTNERS_CSV
  if (!csvPath) {
    console.error('Usage: npx payload run src/scripts/importPartners.ts <path-to.csv>')
    process.exit(1)
  }

  const records = parseCsv(readFileSync(csvPath, 'utf8'))
  console.log(`Parsed ${records.length} row(s) from ${csvPath}`)

  const payload = await getPayload({ config })
  let created = 0
  let skipped = 0
  let emailed = 0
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
          // Random placeholder — the partner sets their own via the activation link.
          password: randomBytes(32).toString('hex'),
          status: 'approved',
          source: 'migrated',
        },
      })
      created++

      const token = await payload.forgotPassword({
        collection: 'partners',
        data: { email },
        disableEmail: true,
        expiration: ACTIVATION_EXPIRATION_MS,
      })

      const result = await sendActivationEmail({ to: email, firstName, link: activationLink(token) })
      if (result.ok) emailed++
      else console.log(`  activation link (email not sent) for ${email}: ${activationLink(token)}`)
    } catch (error) {
      failed++
      console.error(`  FAILED: ${email}`, error instanceof Error ? error.message : error)
    }
  }

  console.log(`\nDone. created=${created} emailed=${emailed} skipped=${skipped} failed=${failed}`)
  process.exit(failed ? 1 : 0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
