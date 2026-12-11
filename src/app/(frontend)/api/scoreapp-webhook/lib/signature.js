// Checks that a webhook really came from ScoreApp.
//
// ScoreApp sends a "Scoreapp-Signature" header: an HMAC-SHA256 of the request
// body, keyed with the secret you enter in ScoreApp. Its help article shows
// samples that disagree on details (hex vs base64, raw body vs re-serialised
// JSON), so we accept any of those forms. All of them still require knowing
// the secret, so this does not weaken the check.

import crypto from 'node:crypto';

export function safeEqual(a, b) {
  const ab = Buffer.from(String(a), 'utf8');
  const bb = Buffer.from(String(b), 'utf8');
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}

export function verifySignature(rawBody, header, secret) {
  if (!header || !secret) return false;
  const given = String(header).trim().replace(/^sha256=/i, '');
  if (!given) return false;

  const bodies = [rawBody];
  try {
    const reserialised = JSON.stringify(JSON.parse(rawBody));
    if (reserialised !== rawBody) bodies.push(reserialised);
  } catch {
    // Not JSON; only the raw body can match.
  }

  for (const body of bodies) {
    const mac = crypto.createHmac('sha256', secret).update(body, 'utf8').digest();
    const hex = mac.toString('hex');
    const b64 = mac.toString('base64');
    if (safeEqual(hex, given.toLowerCase()) || safeEqual(b64, given)) return true;
  }
  return false;
}
