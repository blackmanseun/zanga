// Reads the connector's settings from environment variables.
// Set these in Vercel: Project > Settings > Environment Variables.

export class ConfigError extends Error {}

function toInt(value) {
  if (value === undefined || value === null || String(value).trim() === '') return null;
  const n = Number.parseInt(String(value).trim(), 10);
  return Number.isFinite(n) ? n : null;
}

export function loadConfig(env = process.env) {
  const cfg = {
    odooUrl: String(env.ODOO_URL || '').trim().replace(/\/+$/, ''),
    odooDb: String(env.ODOO_DB || '').trim(),
    odooLogin: String(env.ODOO_LOGIN || '').trim(),
    odooApiKey: String(env.ODOO_API_KEY || '').trim(),
    // auto = try the newer JSON-2 API first, fall back to JSON-RPC if this Odoo doesn't have it.
    odooApi: String(env.ODOO_API || 'auto').trim().toLowerCase(),
    teamId: toInt(env.ODOO_TEAM_ID),
    salespersonId: toInt(env.ODOO_SALESPERSON_ID),
    leadType: String(env.ODOO_LEAD_TYPE || '').trim().toLowerCase(),
    webhookSecret: String(env.SCOREAPP_WEBHOOK_SECRET || '').trim(),
    webhookToken: String(env.WEBHOOK_TOKEN || '').trim(),
    timeoutMs: toInt(env.ODOO_TIMEOUT_MS) || 6000,
  };

  const missing = [];
  if (!cfg.odooUrl) missing.push('ODOO_URL');
  if (!cfg.odooApiKey) missing.push('ODOO_API_KEY');
  if (!cfg.webhookSecret && !cfg.webhookToken) missing.push('SCOREAPP_WEBHOOK_SECRET or WEBHOOK_TOKEN');
  if (!['auto', 'json2', 'jsonrpc'].includes(cfg.odooApi)) {
    throw new ConfigError(`ODOO_API must be auto, json2 or jsonrpc (got "${cfg.odooApi}")`);
  }
  if (cfg.odooApi === 'jsonrpc') {
    if (!cfg.odooDb) missing.push('ODOO_DB');
    if (!cfg.odooLogin) missing.push('ODOO_LOGIN');
  }
  if (cfg.leadType && !['lead', 'opportunity'].includes(cfg.leadType)) {
    throw new ConfigError(`ODOO_LEAD_TYPE must be lead or opportunity (got "${cfg.leadType}")`);
  }
  if (missing.length) {
    throw new ConfigError(`Missing settings: ${missing.join(', ')}`);
  }
  if (!/^https:\/\//i.test(cfg.odooUrl)) {
    throw new ConfigError('ODOO_URL must start with https://');
  }
  return cfg;
}
