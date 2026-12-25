import { neon } from '@neondatabase/serverless';
import {
  isValidSyncKey,
  mergeWorkspaces,
  normalizeIncomingWorkspace,
  normalizeStoredWorkspace,
  stableStringify,
  toPublicWorkspace,
} from '../lib/sync-core.mjs';

const MAX_BODY_BYTES = 2_000_000;
const MAX_ATTEMPTS = 8;
const EMPTY_WORKSPACE = { version: 1, decks: {}, scenes: { fields: {} } };

let sqlClient = null;
let schemaPromise = null;

function getSql() {
  const url =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.NEON_DATABASE_URL;
  if (!url) throw new Error('Database connection is not configured.');
  if (!sqlClient) sqlClient = neon(url);
  return sqlClient;
}

async function ensureSchema(sql) {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS hsk_sync (
          sync_id TEXT PRIMARY KEY,
          revision BIGINT NOT NULL DEFAULT 0,
          data JSONB NOT NULL DEFAULT '{}'::jsonb,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;
    })().catch((err) => {
      schemaPromise = null;
      throw err;
    });
  }
  return schemaPromise;
}

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req) {
  if (
    req.body !== undefined &&
    req.body !== null &&
    typeof req.body === 'object' &&
    !Buffer.isBuffer(req.body)
  ) {
    return req.body;
  }
  if (Buffer.isBuffer(req.body)) {
    if (req.body.length > MAX_BODY_BYTES) {
      const err = new Error('Payload too large.');
      err.statusCode = 413;
      throw err;
    }
    const text = req.body.toString('utf8');
    return text ? JSON.parse(text) : {};
  }
  if (typeof req.body === 'string') {
    if (Buffer.byteLength(req.body, 'utf8') > MAX_BODY_BYTES) {
      const err = new Error('Payload too large.');
      err.statusCode = 413;
      throw err;
    }
    return req.body ? JSON.parse(req.body) : {};
  }
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buffer.length;
    if (total > MAX_BODY_BYTES) {
      const err = new Error('Payload too large.');
      err.statusCode = 413;
      throw err;
    }
    chunks.push(buffer);
  }
  const text = Buffer.concat(chunks).toString('utf8');
  return text ? JSON.parse(text) : {};
}

function storedWorkspace(data) {
  if (typeof data === 'string') {
    try {
      return normalizeStoredWorkspace(JSON.parse(data));
    } catch (err) {
      return normalizeStoredWorkspace(null);
    }
  }
  return normalizeStoredWorkspace(data);
}

async function pullWorkspace(sql, key) {
  const rows = await sql`
    SELECT revision, data
    FROM hsk_sync
    WHERE sync_id = ${key}
  `;
  if (!rows.length) {
    return { revision: 0, workspace: EMPTY_WORKSPACE };
  }
  const row = rows[0];
  return {
    revision: Number(row.revision) || 0,
    workspace: toPublicWorkspace(storedWorkspace(row.data)),
  };
}

async function mergeWorkspace(sql, key, incoming) {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const rows = await sql`
      SELECT revision, data
      FROM hsk_sync
      WHERE sync_id = ${key}
    `;
    const row = rows[0] || null;
    const revision = row ? Number(row.revision) || 0 : 0;
    const stored = storedWorkspace(row ? row.data : null);
    const merged = mergeWorkspaces(stored, incoming);
    const changed = stableStringify(merged) !== stableStringify(stored);

    if (!changed) {
      return { revision, workspace: toPublicWorkspace(merged) };
    }

    if (!row) {
      const inserted = await sql`
        INSERT INTO hsk_sync (sync_id, revision, data, updated_at)
        VALUES (${key}, 1, ${JSON.stringify(merged)}::jsonb, now())
        ON CONFLICT (sync_id) DO NOTHING
        RETURNING revision
      `;
      if (inserted.length) {
        return {
          revision: Number(inserted[0].revision) || 1,
          workspace: toPublicWorkspace(merged),
        };
      }
      continue;
    }

    const updated = await sql`
      UPDATE hsk_sync
      SET data = ${JSON.stringify(merged)}::jsonb,
          revision = revision + 1,
          updated_at = now()
      WHERE sync_id = ${key}
        AND revision = ${revision}
      RETURNING revision
    `;
    if (updated.length) {
      return {
        revision: Number(updated[0].revision) || revision + 1,
        workspace: toPublicWorkspace(merged),
      };
    }
  }
  const err = new Error('Sync conflict.');
  err.statusCode = 409;
  throw err;
}

export default async function handler(req, res) {
  try {
    if (req.method === 'OPTIONS') {
      res.statusCode = 204;
      res.setHeader('Allow', 'GET, POST, OPTIONS');
      res.end();
      return;
    }

    const url = new URL(req.url || '/', 'http://localhost');

    if (req.method === 'GET') {
      const key = url.searchParams.get('key') || '';
      if (!isValidSyncKey(key)) {
        sendJson(res, 400, { error: 'invalid_key' });
        return;
      }
      const sql = getSql();
      await ensureSchema(sql);
      const result = await pullWorkspace(sql, key);
      sendJson(res, 200, result);
      return;
    }

    if (req.method !== 'POST') {
      res.setHeader('Allow', 'GET, POST, OPTIONS');
      sendJson(res, 405, { error: 'method_not_allowed' });
      return;
    }

    const declaredLength = Number(req.headers && req.headers['content-length']);
    if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
      sendJson(res, 413, { error: 'payload_too_large' });
      return;
    }

    const body = await readJsonBody(req);
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      sendJson(res, 400, { error: 'invalid_body' });
      return;
    }
    if (!isValidSyncKey(body.key)) {
      sendJson(res, 400, { error: 'invalid_key' });
      return;
    }
    if (!body.data || typeof body.data !== 'object' || Array.isArray(body.data)) {
      sendJson(res, 400, { error: 'invalid_data' });
      return;
    }

    const incoming = normalizeIncomingWorkspace(body.data);
    const sql = getSql();
    await ensureSchema(sql);
    const result = await mergeWorkspace(sql, body.key, incoming);
    sendJson(res, 200, result);
  } catch (err) {
    if (err instanceof SyntaxError) {
      sendJson(res, 400, { error: 'invalid_json' });
      return;
    }
    const status = Number(err && err.statusCode) || 500;
    if (status >= 500) {
      console.error('Sync API error:', err && err.message ? err.message : err);
      sendJson(res, 500, { error: 'sync_unavailable' });
      return;
    }
    if (status === 413) {
      sendJson(res, 413, { error: 'payload_too_large' });
      return;
    }
    if (status === 409) {
      sendJson(res, 409, { error: 'conflict' });
      return;
    }
    sendJson(res, status === 400 ? 400 : 500, {
      error: status === 400 ? 'invalid_request' : 'sync_unavailable',
    });
  }
}
