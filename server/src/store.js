import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { HttpError, randomId } from './http.js';

// Uploaded files live in a temp folder for a limited time; jobs live in memory.
// This fits a single Render instance. With several instances, move both to Redis/S3.
export class Store {
  constructor({ dir, uploadTtlMs, jobTtlMs, maxJobsPerDay, now = Date.now }) {
    this.dir = dir;
    this.uploadTtlMs = uploadTtlMs;
    this.jobTtlMs = jobTtlMs;
    this.maxJobsPerDay = maxJobsPerDay;
    this.now = now;
    this.uploads = new Map();
    this.tokens = new Map();
    this.jobs = new Map();
    this.day = '';
    this.dayCount = 0;
    fs.mkdirSync(dir, { recursive: true });
    this.timer = setInterval(() => this.sweep().catch(() => {}), 60_000);
    this.timer.unref?.();
  }

  async saveUpload(buf, { ext, mime, name }) {
    const id = randomId(16);
    const token = randomId(24);
    const file = path.join(this.dir, `${id}.${ext}`);
    await fsp.writeFile(file, buf, { mode: 0o600 });
    const t = this.now();
    const upload = { id, token, file, ext, mime, name: name || `upload.${ext}`, bytes: buf.length, createdAt: t, expiresAt: t + this.uploadTtlMs };
    this.uploads.set(id, upload);
    this.tokens.set(token, id);
    return upload;
  }

  getUpload(id) {
    const u = this.uploads.get(String(id || ''));
    if (!u || this.now() >= u.expiresAt) return null;
    return u;
  }

  getUploadByToken(token) {
    const id = this.tokens.get(String(token || ''));
    return id ? this.getUpload(id) : null;
  }

  consumeDailyBudget() {
    const today = new Date(this.now()).toISOString().slice(0, 10);
    if (today !== this.day) { this.day = today; this.dayCount = 0; }
    if (this.maxJobsPerDay > 0 && this.dayCount >= this.maxJobsPerDay) {
      throw new HttpError(429, 'The daily processing limit has been reached. Try again tomorrow.', { code: 'daily_limit' });
    }
    this.dayCount += 1;
  }

  createJob(kind, data) {
    const t = this.now();
    const job = { id: randomId(16), kind, status: 'processing', progress: null, createdAt: t, updatedAt: t, nextPollAt: 0, pollErrors: 0, ...data };
    this.jobs.set(job.id, job);
    return job;
  }

  getJob(id, kind) {
    const job = this.jobs.get(String(id || ''));
    if (!job || (kind && job.kind !== kind)) return null;
    if (this.now() - job.createdAt > this.jobTtlMs) return null;
    return job;
  }

  async sweep() {
    const t = this.now();
    for (const [id, u] of this.uploads) {
      if (t >= u.expiresAt) {
        this.uploads.delete(id);
        this.tokens.delete(u.token);
        await fsp.rm(u.file, { force: true }).catch(() => {});
      }
    }
    for (const [id, j] of this.jobs) if (t - j.createdAt > this.jobTtlMs) this.jobs.delete(id);
  }

  stop() { clearInterval(this.timer); }
}
