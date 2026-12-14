/**
 * Lightweight KASROZ Stats & Telemetry Sync Server
 * Bound to 127.0.0.1:8093 behind Caddy (kasroz.home.mare.nz/api/* & home.mare.nz/kasroz/api/*).
 *
 * Persists:
 *   - ~/.local/share/kasroz/stats.json     (full trainer state, atomic write)
 *   - ~/.local/share/kasroz/attempts.jsonl (append-only per-word timing/swipe telemetry log)
 */

import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';

const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT || 8093);
const DATA_DIR = process.env.KASROZ_DATA_DIR || path.join(os.homedir(), '.local', 'share', 'kasroz');
const STATS_FILE = path.join(DATA_DIR, 'stats.json');
const ATTEMPTS_FILE = path.join(DATA_DIR, 'attempts.jsonl');
const MAX_BODY_BYTES = 2 * 1024 * 1024; // 2 MB cap

async function ensureDataDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readStoredStats() {
  try {
    const raw = await fs.readFile(STATS_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === 'ENOENT') return null;
    throw err;
  }
}

async function writeStoredStats(payload) {
  await ensureDataDir();
  const tmp = `${STATS_FILE}.tmp.${process.pid}.${Date.now()}`;
  await fs.writeFile(tmp, JSON.stringify(payload, null, 2), 'utf8');
  await fs.rename(tmp, STATS_FILE);
}

async function appendAttempt(entry) {
  await ensureDataDir();
  const line = JSON.stringify({ ...entry, serverTs: Date.now() }) + '\n';
  await fs.appendFile(ATTEMPTS_FILE, line, 'utf8');
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('Payload too large'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function stateRichness(s) {
  if (!s || typeof s !== 'object') return 0;
  const words = Number(s.totals?.wordsCompleted || 0);
  const chars = Number(s.totals?.charsTyped || 0);
  const tracked = s.wordStats ? Object.keys(s.wordStats).length : 0;
  return words * 100 + tracked * 10 + Math.min(chars, 99);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const p = url.pathname;

    if (p === '/api/health' && req.method === 'GET') {
      const existing = await readStoredStats();
      return sendJson(res, 200, {
        ok: true,
        hasStats: Boolean(existing?.state),
        updatedAt: existing?.updatedAt || null,
        wordsCompleted: existing?.state?.totals?.wordsCompleted || 0,
      });
    }

    if (p === '/api/stats' && req.method === 'GET') {
      const existing = await readStoredStats();
      return sendJson(res, 200, {
        ok: true,
        state: existing?.state || null,
        updatedAt: existing?.updatedAt || null,
      });
    }

    if (p === '/api/stats' && (req.method === 'PUT' || req.method === 'POST')) {
      const raw = await readBody(req);
      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch {
        return sendJson(res, 400, { ok: false, error: 'Invalid JSON' });
      }

      const incomingState = parsed?.state && typeof parsed.state === 'object' ? parsed.state : parsed;
      const forceReset = Boolean(parsed?.forceReset);

      if (!incomingState || typeof incomingState !== 'object' || !incomingState.totals) {
        return sendJson(res, 400, { ok: false, error: 'Invalid state object' });
      }

      const existing = await readStoredStats();
      const existingRich = stateRichness(existing?.state);
      const incomingRich = stateRichness(incomingState);

      // Guard: never let an empty/brand-new device accidentally clobber existing server progress
      if (!forceReset && existing?.state && incomingRich === 0 && existingRich > 0) {
        return sendJson(res, 200, {
          ok: true,
          accepted: false,
          reason: 'server_newer',
          state: existing.state,
          updatedAt: existing.updatedAt,
        });
      }

      // Guard: if incoming has strictly fewer completed words than server without forceReset,
      // keep server state unless it's only a settings-only update (equal words)
      if (!forceReset && existing?.state && incomingRich < existingRich) {
        return sendJson(res, 200, {
          ok: true,
          accepted: false,
          reason: 'server_richer',
          state: existing.state,
          updatedAt: existing.updatedAt,
        });
      }

      const record = {
        updatedAt: Date.now(),
        state: incomingState,
      };
      await writeStoredStats(record);
      return sendJson(res, 200, {
        ok: true,
        accepted: true,
        updatedAt: record.updatedAt,
      });
    }

    if (p === '/api/attempt' && req.method === 'POST') {
      const raw = await readBody(req);
      let entry;
      try {
        entry = JSON.parse(raw);
      } catch {
        return sendJson(res, 400, { ok: false, error: 'Invalid JSON' });
      }
      if (!entry || typeof entry !== 'object' || !entry.word) {
        return sendJson(res, 400, { ok: false, error: 'Invalid attempt payload' });
      }
      await appendAttempt(entry);
      return sendJson(res, 200, { ok: true });
    }

    return sendJson(res, 404, { ok: false, error: 'Not found' });
  } catch (err) {
    const status = err.status || 500;
    return sendJson(res, status, { ok: false, error: err.message || 'Server error' });
  }
});

ensureDataDir()
  .then(() => {
    server.listen(PORT, HOST, () => {
      console.log(`KASROZ sync server listening on http://${HOST}:${PORT} (data: ${DATA_DIR})`);
    });
  })
  .catch((err) => {
    console.error('Failed to start KASROZ sync server:', err);
    process.exit(1);
  });
