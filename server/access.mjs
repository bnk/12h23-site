// Demandes d'accès : validation, stockage SQLite, limite par adresse. Aucune dépendance.
import { DatabaseSync } from 'node:sqlite';

const AXES = ['harness', 'context', 'evals'];
const HOUR = 3_600_000;
// Repère CNIL pour les prospects : 3 ans après le dernier contact venant de la personne.
export const RETENTION_YEARS = 3;

export function parseRequest(input) {
  const data = input && typeof input === 'object' ? input : {};
  if (data.website) return { ok: false, reason: 'bot' };
  const email = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, reason: 'email' };
  const axis = data.axis === undefined || data.axis === 'any' ? null : data.axis;
  if (axis !== null && !AXES.includes(axis)) return { ok: false, reason: 'axis' };
  return { ok: true, email, axis };
}

export function openStore(path) {
  const db = new DatabaseSync(path);
  db.exec('PRAGMA busy_timeout = 5000'); // le service et la sauvegarde partagent la base
  db.exec('PRAGMA secure_delete = ON'); // une adresse effacée ne reste pas dans le fichier
  db.exec('CREATE TABLE IF NOT EXISTS requests (email TEXT PRIMARY KEY, axis TEXT, created_at TEXT NOT NULL)');
  const insert = db.prepare(
    'INSERT INTO requests (email, axis, created_at) VALUES (?, ?, ?) ON CONFLICT(email) DO UPDATE SET axis = excluded.axis, created_at = excluded.created_at',
  );
  return {
    save: (email, axis, now = new Date()) => void insert.run(email, axis, now.toISOString()),
    purge(now = new Date()) {
      const limit = new Date(now);
      limit.setUTCFullYear(limit.getUTCFullYear() - RETENTION_YEARS);
      db.prepare('DELETE FROM requests WHERE created_at < ?').run(limit.toISOString());
    },
    copyTo: (file) => void db.prepare('VACUUM INTO ?').run(file),
    close: () => db.close(),
    list: () => db.prepare('SELECT email, axis, created_at FROM requests ORDER BY created_at').all(),
  };
}

export function createLimiter(max = 5) {
  const hits = new Map();
  return (ip, now = Date.now()) => {
    if (hits.size > 10_000) hits.clear(); // borne la mémoire
    const recent = (hits.get(ip) ?? []).filter((t) => now - t < HOUR);
    const ok = recent.length < max;
    if (ok) recent.push(now);
    hits.set(ip, recent);
    return ok;
  };
}

export function createHandler({ store, allow }) {
  return async (req, res) => {
    const reply = (status) => res.writeHead(status, { 'cache-control': 'no-store' }).end();
    try {
      if (req.url !== '/api/access') return reply(404);
      if (req.method !== 'POST') return reply(405);
      // Le JSON impose une requête de même origine dans un navigateur.
      if (!req.headers['content-type']?.startsWith('application/json')) return reply(415);
      const chunks = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size <= 4096) chunks.push(chunk);
      }
      // Caddy écrit X-Forwarded-For ; le service n'écoute que sur 127.0.0.1.
      const ip = req.headers['x-forwarded-for']?.split(',').at(-1).trim() || req.socket.remoteAddress;
      if (size > 4096) return reply(413);
      if (!allow(ip)) return reply(429);
      let input;
      try {
        input = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      } catch {
        return reply(400);
      }
      const request = parseRequest(input);
      if (!request.ok) return reply(request.reason === 'bot' ? 200 : 400);
      store.save(request.email, request.axis);
      reply(200);
    } catch (error) {
      console.error('access:', error.message);
      reply(500);
    }
  };
}
