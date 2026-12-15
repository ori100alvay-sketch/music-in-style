import crypto from 'node:crypto';

export class HttpError extends Error {
  constructor(status, message, extra = {}) {
    super(message);
    this.status = status;
    this.extra = extra;
  }
}

export function sendJson(res, status, body, headers = {}) {
  const data = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(data),
    'Cache-Control': 'no-store',
    ...headers,
  });
  res.end(data);
}

export function readBody(req, limitBytes) {
  return new Promise((resolve, reject) => {
    const declared = Number(req.headers['content-length']);
    if (Number.isFinite(declared) && declared > limitBytes) {
      req.resume();
      reject(new HttpError(413, `File is too large. The limit is ${Math.round(limitBytes / 1048576)} MB.`));
      return;
    }
    const chunks = [];
    let size = 0;
    let done = false;
    req.on('data', (chunk) => {
      if (done) return;
      size += chunk.length;
      if (size > limitBytes) {
        done = true;
        req.resume();
        reject(new HttpError(413, `File is too large. The limit is ${Math.round(limitBytes / 1048576)} MB.`));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => { if (!done) { done = true; resolve(Buffer.concat(chunks)); } });
    req.on('error', (err) => { if (!done) { done = true; reject(err); } });
  });
}

export async function readJson(req, limitBytes = 64 * 1024) {
  const buf = await readBody(req, limitBytes);
  if (!buf.length) return {};
  try {
    const value = JSON.parse(buf.toString('utf8'));
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('not an object');
    return value;
  } catch {
    throw new HttpError(400, 'Request body must be a JSON object.');
  }
}

export function clientIp(req, trustProxy) {
  if (trustProxy) {
    const xff = String(req.headers['x-forwarded-for'] || '');
    // The right-most entry is the one added by the hosting proxy (Render); left ones can be forged.
    const parts = xff.split(',').map((s) => s.trim()).filter(Boolean);
    if (parts.length) return parts[parts.length - 1];
  }
  return req.socket?.remoteAddress || 'unknown';
}

export function safeEqual(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

export function randomId(bytes = 16) {
  return crypto.randomBytes(bytes).toString('base64url');
}

// Fixed-window rate limiter kept in memory (fine for one Render instance).
export function createRateLimiter({ windowMs, max, now = Date.now }) {
  const hits = new Map();
  return {
    hit(key) {
      const t = now();
      let entry = hits.get(key);
      if (!entry || t >= entry.reset) {
        entry = { count: 0, reset: t + windowMs };
        hits.set(key, entry);
      }
      entry.count += 1;
      if (hits.size > 20000) {
        for (const [k, v] of hits) if (t >= v.reset) hits.delete(k);
      }
      return { ok: entry.count <= max, retryAfter: Math.max(1, Math.ceil((entry.reset - t) / 1000)) };
    },
  };
}

export class TtlCache {
  constructor({ ttlMs, max = 500, now = Date.now }) {
    this.ttlMs = ttlMs;
    this.max = max;
    this.now = now;
    this.map = new Map();
  }
  get(key) {
    const e = this.map.get(key);
    if (!e) return undefined;
    if (this.now() >= e.expires) { this.map.delete(key); return undefined; }
    return e.value;
  }
  set(key, value) {
    if (this.ttlMs <= 0) return;
    if (this.map.size >= this.max) this.map.delete(this.map.keys().next().value);
    this.map.set(key, { value, expires: this.now() + this.ttlMs });
  }
}

// Short, key-free description of an upstream failure.
export async function upstreamError(name, res) {
  let detail = '';
  try {
    const text = await res.text();
    try {
      const j = JSON.parse(text);
      detail = j?.error?.message || j?.detail || j?.error_description || j?.message || (typeof j?.error === 'string' ? j.error : '') || '';
    } catch { detail = text; }
  } catch { /* ignore */ }
  detail = String(detail || '').replace(/\s+/g, ' ').slice(0, 300);
  const err = new Error(`${name} returned HTTP ${res.status}${detail ? `: ${detail}` : ''}`);
  err.upstreamStatus = res.status;
  return err;
}
