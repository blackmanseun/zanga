// The webhook endpoint's logic, written against the standard Request/Response
// API so it runs as a Vercel function or a Next.js route handler unchanged.

import { loadConfig } from './config.js';
import { verifySignature, safeEqual } from './signature.js';
import { buildLead } from './transform.js';
import { OdooClient, findExistingLead, ensureTags, createLead, updateLead } from './odoo.js';

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

function isAuthorised(request, rawBody, cfg) {
  if (cfg.webhookSecret) {
    const signature = request.headers.get('scoreapp-signature');
    if (verifySignature(rawBody, signature, cfg.webhookSecret)) return true;
  }
  if (cfg.webhookToken) {
    const token = new URL(request.url).searchParams.get('token') || '';
    if (token && safeEqual(token, cfg.webhookToken)) return true;
  }
  return false;
}

export async function handleRequest(request, { env = process.env, fetchImpl = globalThis.fetch, logger = console, onResult = null } = {}) {
  if (request.method === 'GET') {
    return json(200, { ok: true, service: 'zanga-scoreapp-odoo' });
  }
  if (request.method !== 'POST') {
    return json(405, { error: 'Method not allowed' });
  }

  let cfg;
  try {
    cfg = loadConfig(env);
  } catch (err) {
    logger.error(`[scoreapp-odoo] Configuration problem: ${err.message}`);
    return json(500, { error: 'Connector is not configured' });
  }

  const rawBody = await request.text();
  if (!isAuthorised(request, rawBody, cfg)) {
    logger.warn('[scoreapp-odoo] Rejected a request with a missing or wrong signature/token');
    return json(401, { error: 'Unauthorized' });
  }

  let payload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    logger.warn('[scoreapp-odoo] Body was not valid JSON');
    return json(400, { error: 'Body must be JSON' });
  }

  const built = buildLead(payload, cfg);
  if (built.skip) {
    // 200 so ScoreApp doesn't keep retrying events we deliberately ignore.
    logger.info(`[scoreapp-odoo] Skipped: ${built.skip}`);
    return json(200, { ok: true, skipped: built.skip });
  }

  // Optional: keep our own copy of the result (e.g. a Payload collection) before
  // touching Odoo, so a CRM outage never loses the record. Isolated: a failure
  // here is logged and never affects the Odoo flow or the response.
  if (onResult) {
    try {
      await onResult(built, payload);
    } catch (err) {
      logger.error(`[scoreapp-odoo] Persist hook failed for result ${built.scoreappId}: ${err.message}`);
    }
  }

  const client = new OdooClient(cfg, fetchImpl);
  const s = built.summary;
  try {
    // One Odoo lead per ScoreApp result: find it first, then create or update.
    const existing = await findExistingLead(client, built.scoreappId);
    if (existing && !built.complete) {
      // A later event without scores must never overwrite a lead that may have them.
      logger.info(`[scoreapp-odoo] ${built.event}: result ${built.scoreappId} already in Odoo as lead ${existing}, nothing to add`);
      return json(200, { ok: true, leadId: existing, duplicate: true });
    }
    const tagIds = await ensureTags(client, built.tags);
    if (existing) {
      await updateLead(client, existing, built.vals, tagIds);
      logger.info(
        `[scoreapp-odoo] ${built.event}: updated lead ${existing} for ${s.who}: ${s.pct}% ${s.stage}, gap ${s.weakest || '?'}, ${s.tier} (via ${client.mode})`
      );
      return json(200, { ok: true, leadId: existing, updated: true });
    }
    const leadId = await createLead(client, built.vals, tagIds);
    logger.info(
      `[scoreapp-odoo] ${built.event}: created lead ${leadId} for ${s.who}: ${built.complete ? `${s.pct}% ${s.stage}, gap ${s.weakest || '?'}` : 'scores to follow'}, ${s.tier} (via ${client.mode})`
    );
    return json(200, { ok: true, leadId });
  } catch (err) {
    // Non-2xx tells ScoreApp to retry (up to 5 times), which covers short Odoo outages.
    logger.error(`[scoreapp-odoo] Failed for result ${built.scoreappId}: ${err.message}`);
    return json(502, { error: 'Could not create the lead in Odoo' });
  }
}
