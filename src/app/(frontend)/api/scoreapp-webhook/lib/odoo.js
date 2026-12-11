// A small Odoo client that speaks both of Odoo's external APIs:
//  - JSON-2 (Odoo 19+): POST /json/2/<model>/<method>, API key as a bearer token.
//  - JSON-RPC (older Odoo): POST /jsonrpc, execute_kw with database, user id and API key.
// In "auto" mode it tries JSON-2 first and switches to JSON-RPC if this Odoo
// doesn't have it. Both accept the same named arguments, so callers don't care.

export class OdooError extends Error {
  constructor(message, { status, fallback = false } = {}) {
    super(message);
    this.status = status;
    this.fallback = fallback;
  }
}

export class OdooClient {
  constructor(cfg, fetchImpl = globalThis.fetch) {
    this.cfg = cfg;
    this.fetch = fetchImpl;
    this.mode = cfg.odooApi === 'auto' ? null : cfg.odooApi; // null = not decided yet
    this.uid = null;
    this.rpcId = 0;
  }

  // `ids` is set for methods that act on existing records (e.g. write).
  async call(model, method, kwargs = {}, ids = null) {
    if (this.mode !== 'jsonrpc') {
      try {
        const result = await this.json2(model, method, ids ? { ids, ...kwargs } : kwargs);
        if (this.mode === null) this.mode = 'json2';
        return result;
      } catch (err) {
        if (this.mode === null && err.fallback) {
          this.mode = 'jsonrpc';
        } else {
          throw err;
        }
      }
    }
    return this.jsonrpc(model, method, kwargs, ids);
  }

  async post(path, headers, body) {
    let res;
    try {
      res = await this.fetch(`${this.cfg.odooUrl}${path}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'User-Agent': 'zanga-scoreapp-odoo/1.0',
          ...headers,
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(this.cfg.timeoutMs || 6000),
      });
    } catch (err) {
      throw new OdooError(`Could not reach Odoo at ${this.cfg.odooUrl}: ${err.message}`);
    }
    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }
    return { res, text, data };
  }

  async json2(model, method, kwargs) {
    const headers = { Authorization: `bearer ${this.cfg.odooApiKey}` };
    if (this.cfg.odooDb) headers['X-Odoo-Database'] = this.cfg.odooDb;
    const { res, text, data } = await this.post(`/json/2/${model}/${method}`, headers, kwargs);
    if (res.ok) return data;
    // A 404 (or an HTML page instead of JSON) on the very first call means this Odoo
    // has no JSON-2 endpoint, so auto mode should switch to JSON-RPC.
    const looksMissing = res.status === 404 || (data === null && res.status >= 400 && res.status < 500 && res.status !== 401 && res.status !== 403);
    const message = data?.message || text.slice(0, 300) || res.statusText;
    throw new OdooError(`Odoo JSON-2 ${model}.${method} failed (${res.status}): ${message}`, {
      status: res.status,
      fallback: looksMissing,
    });
  }

  async rpc(service, method, args) {
    const { res, text, data } = await this.post('/jsonrpc', {}, {
      jsonrpc: '2.0',
      method: 'call',
      params: { service, method, args },
      id: ++this.rpcId,
    });
    if (!res.ok || !data) {
      throw new OdooError(`Odoo JSON-RPC ${service}.${method} failed (${res.status}): ${text.slice(0, 300)}`, {
        status: res.status,
      });
    }
    if (data.error) {
      const msg = data.error.data?.message || data.error.message || 'Unknown error';
      throw new OdooError(`Odoo JSON-RPC ${service}.${method} error: ${msg}`, { status: res.status });
    }
    return data.result;
  }

  async jsonrpc(model, method, kwargs, ids = null) {
    if (!this.cfg.odooDb || !this.cfg.odooLogin) {
      throw new OdooError('This Odoo needs the older JSON-RPC API, so ODOO_DB and ODOO_LOGIN must be set');
    }
    if (!this.uid) {
      const uid = await this.rpc('common', 'authenticate', [this.cfg.odooDb, this.cfg.odooLogin, this.cfg.odooApiKey, {}]);
      if (!uid) throw new OdooError('Odoo rejected the login or API key (check ODOO_DB, ODOO_LOGIN, ODOO_API_KEY)', { status: 401 });
      this.uid = uid;
    }
    const args = ids ? [ids] : [];
    return this.rpc('object', 'execute_kw', [this.cfg.odooDb, this.uid, this.cfg.odooApiKey, model, method, args, kwargs]);
  }
}

function firstId(result) {
  if (Array.isArray(result)) return result[0];
  return result;
}

// Find an existing lead for this ScoreApp result, so ScoreApp's automatic
// retries never create duplicates.
export async function findExistingLead(client, scoreappId) {
  const rows = await client.call('crm.lead', 'search_read', {
    domain: [['description', 'ilike', scoreappId]],
    fields: ['id'],
    limit: 1,
    context: { active_test: false },
  });
  return Array.isArray(rows) && rows.length ? rows[0].id : null;
}

// Look up tags by name, creating any that don't exist yet. Returns their ids.
export async function ensureTags(client, names) {
  const unique = [...new Set(names.filter(Boolean))];
  if (!unique.length) return [];
  const existing = await client.call('crm.tag', 'search_read', {
    domain: [['name', 'in', unique]],
    fields: ['id', 'name'],
  });
  const byName = new Map((existing || []).map((t) => [t.name, t.id]));
  const missing = unique.filter((n) => !byName.has(n));
  if (missing.length) {
    const created = await client.call('crm.tag', 'create', { vals_list: missing.map((name) => ({ name })) });
    const ids = Array.isArray(created) ? created : [created];
    missing.forEach((name, i) => byName.set(name, ids[i]));
  }
  return unique.map((n) => byName.get(n)).filter((id) => Number.isInteger(id));
}

// Update a lead in place. Sales team, salesperson and lead type are left alone,
// so nothing a salesperson has already changed gets reassigned.
export async function updateLead(client, leadId, vals, tagIds) {
  const record = { ...vals };
  delete record.team_id;
  delete record.user_id;
  delete record.type;
  if (tagIds.length) record.tag_ids = [[6, 0, tagIds]];
  await client.call('crm.lead', 'write', { vals: record }, [leadId]);
  return leadId;
}

export async function createLead(client, vals, tagIds) {
  const record = { ...vals };
  if (tagIds.length) record.tag_ids = [[6, 0, tagIds]];
  const result = await client.call('crm.lead', 'create', { vals_list: [record] });
  return firstId(result);
}
