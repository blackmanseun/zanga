// ScoreApp → Odoo connector, folded into the Zanga site (see
// README "Adding it to the Zanga website instead"). The lib/ folder lives
// alongside this file, so the handler is imported from ./lib/handler.js.
//
// In addition to the Odoo lead the connector creates, each result is mirrored
// into the `scorecard-results` Payload collection via the onResult hook, so we
// keep our own record. The upsert is keyed on the ScoreApp result id, so
// retries and ScoreApp's separate events collapse into one row, and a later
// event without scores never overwrites a row that already has them.

import { getPayload } from 'payload';
import config from '@payload-config';
import { handleRequest } from './lib/handler.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function persistToPayload(built, payload) {
  const db = await getPayload({ config });
  const s = built.summary || {};
  const vals = built.vals || {};

  const data = {
    scoreappResultId: built.scoreappId,
    event: built.event,
    name: vals.name,
    email: vals.email_from,
    // transform.js sets contact_name / partner_name to false when absent.
    contactName: vals.contact_name || undefined,
    organisation: vals.partner_name || undefined,
    tier: s.tier || undefined,
    stage: s.stage || undefined,
    scorePercent: typeof s.pct === 'number' ? s.pct : undefined,
    weakestPillar: s.weakest || undefined,
    moment: s.moment || undefined,
    tags: built.tags || [],
    complete: Boolean(built.complete),
    raw: payload,
  };

  const existing = await db.find({
    collection: 'scorecard-results',
    where: { scoreappResultId: { equals: built.scoreappId } },
    limit: 1,
    depth: 0,
  });
  const current = existing.docs[0];

  if (!current) {
    await db.create({ collection: 'scorecard-results', data });
    return;
  }
  // A later event without scores must never overwrite a record that has them.
  if (current.complete && !built.complete) return;
  await db.update({ collection: 'scorecard-results', id: current.id, data });
}

export function GET(request) {
  return handleRequest(request);
}

export function POST(request) {
  return handleRequest(request, { onResult: persistToPayload });
}
