import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import { Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';

// A small ZIP reader for the Demucs worker's stems archive. It reads from disk and
// streams each entry out, so a large archive of WAV files never sits in memory.
// Handles stored (0) and deflate (8) entries, which is what Python's zipfile writes.

const EOCD_SIG = 0x06054b50;
const CEN_SIG = 0x02014b50;
const LOC_SIG = 0x04034b50;

async function readAt(fh, position, length) {
  const buf = Buffer.alloc(length);
  const { bytesRead } = await fh.read(buf, 0, length, position);
  return buf.subarray(0, bytesRead);
}

export async function listZip(file) {
  const fh = await fsp.open(file, 'r');
  try {
    const { size } = await fh.stat();
    if (size < 22) throw new Error('The stems archive is empty or broken.');
    const tailLen = Math.min(size, 22 + 0xffff);
    const tail = await readAt(fh, size - tailLen, tailLen);
    let eocd = -1;
    for (let i = tail.length - 22; i >= 0; i -= 1) if (tail.readUInt32LE(i) === EOCD_SIG) { eocd = i; break; }
    if (eocd < 0) throw new Error('The stems archive is not a ZIP file.');
    const count = tail.readUInt16LE(eocd + 10);
    const cenSize = tail.readUInt32LE(eocd + 12);
    const cenOffset = tail.readUInt32LE(eocd + 16);
    if (cenOffset === 0xffffffff || count === 0xffff) throw new Error('ZIP64 archives are not supported.');
    if (cenOffset + cenSize > size) throw new Error('The stems archive is broken.');
    const cen = await readAt(fh, cenOffset, cenSize);
    const entries = [];
    let p = 0;
    for (let n = 0; n < count; n += 1) {
      if (p + 46 > cen.length || cen.readUInt32LE(p) !== CEN_SIG) throw new Error('The stems archive is broken.');
      const flags = cen.readUInt16LE(p + 8);
      const method = cen.readUInt16LE(p + 10);
      const compressedSize = cen.readUInt32LE(p + 20);
      const size2 = cen.readUInt32LE(p + 24);
      const nameLen = cen.readUInt16LE(p + 28);
      const extraLen = cen.readUInt16LE(p + 30);
      const commentLen = cen.readUInt16LE(p + 32);
      const localOffset = cen.readUInt32LE(p + 42);
      const name = cen.subarray(p + 46, p + 46 + nameLen).toString(flags & 0x800 ? 'utf8' : 'latin1');
      entries.push({ name, method, compressedSize, size: size2, localOffset, encrypted: Boolean(flags & 1) });
      p += 46 + nameLen + extraLen + commentLen;
    }
    for (const e of entries) {
      const loc = await readAt(fh, e.localOffset, 30);
      if (loc.length < 30 || loc.readUInt32LE(0) !== LOC_SIG) throw new Error('The stems archive is broken.');
      e.dataStart = e.localOffset + 30 + loc.readUInt16LE(26) + loc.readUInt16LE(28);
      if (e.dataStart + e.compressedSize > size) throw new Error('The stems archive is cut short.');
    }
    return entries;
  } finally {
    await fh.close();
  }
}

// Extracts the entries that pass `accept(baseName)` into `dir`, flat, under safe names.
export async function extractZip(file, dir, { accept = () => true, maxEntryBytes = 600 * 1048576, maxTotalBytes = 1500 * 1048576 } = {}) {
  const entries = await listZip(file);
  const out = [];
  let total = 0;
  for (const e of entries) {
    if (e.name.endsWith('/')) continue;
    const base = path.basename(e.name.replace(/\\/g, '/'));
    if (!/^[A-Za-z0-9._-]{1,80}$/.test(base) || !accept(base)) continue;
    if (e.encrypted) throw new Error('The stems archive is encrypted.');
    if (e.method !== 0 && e.method !== 8) throw new Error(`Unsupported compression in the stems archive (${e.method}).`);
    if (e.size > maxEntryBytes) throw new Error('A stem in the archive is too large.');
    const target = path.join(dir, base);
    let written = 0;
    const counter = new Transform({
      transform(chunk, _enc, cb) {
        written += chunk.length;
        if (written > maxEntryBytes || total + written > maxTotalBytes) return cb(new Error('The stems archive is too large.'));
        return cb(null, chunk);
      },
    });
    if (e.compressedSize === 0) {
      await fsp.writeFile(target, Buffer.alloc(0), { mode: 0o600 });
    } else {
      const steps = [fs.createReadStream(file, { start: e.dataStart, end: e.dataStart + e.compressedSize - 1 })];
      if (e.method === 8) steps.push(zlib.createInflateRaw());
      steps.push(counter, fs.createWriteStream(target, { mode: 0o600 }));
      await pipeline(...steps);
    }
    total += written;
    out.push({ name: base, file: target, bytes: written });
  }
  return out;
}
