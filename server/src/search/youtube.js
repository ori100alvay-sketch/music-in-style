import { upstreamError } from '../http.js';

const decode = (s) => String(s || '')
  .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));

export function isoDurationMs(iso) {
  const m = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?)?$/.exec(String(iso || ''));
  if (!m) return null;
  const [, d, h, mi, s] = m.map((v) => Number(v || 0));
  return Math.round(((d * 24 + h) * 3600 + mi * 60 + s) * 1000);
}

const cleanChannel = (c) => String(c || '').replace(/\s*-\s*Topic$/i, '').replace(/VEVO$/i, '').trim();

// YouTube Data API v3. search.list has its own small daily quota (about 100 calls by default),
// so the search route caches answers. Only links and metadata are used, never the audio.
export async function searchYouTube(q, { fetch, key, limit, region }) {
  const url = new URL('https://www.googleapis.com/youtube/v3/search');
  url.searchParams.set('part', 'snippet');
  url.searchParams.set('type', 'video');
  url.searchParams.set('videoCategoryId', '10');
  url.searchParams.set('maxResults', String(Math.min(limit, 25)));
  url.searchParams.set('q', q);
  if (region) url.searchParams.set('regionCode', region);
  url.searchParams.set('key', key);
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw await upstreamError('YouTube', res);
  const data = await res.json();
  const items = (data.items || []).filter((x) => x?.id?.videoId);
  const durations = {};
  if (items.length) {
    const v = new URL('https://www.googleapis.com/youtube/v3/videos');
    v.searchParams.set('part', 'contentDetails');
    v.searchParams.set('id', items.map((x) => x.id.videoId).join(','));
    v.searchParams.set('key', key);
    try {
      const vr = await fetch(v, { signal: AbortSignal.timeout(8000) });
      if (vr.ok) for (const it of (await vr.json()).items || []) durations[it.id] = isoDurationMs(it.contentDetails?.duration);
    } catch { /* durations are optional */ }
  }
  return items.map((x) => {
    const id = x.id.videoId;
    const t = x.snippet?.thumbnails || {};
    return {
      source: 'youtube',
      id,
      title: decode(x.snippet?.title),
      artist: cleanChannel(decode(x.snippet?.channelTitle)),
      album: null,
      artwork: (t.high || t.medium || t.default || {}).url || null,
      durationMs: durations[id] ?? null,
      previewUrl: null,
      url: `https://www.youtube.com/watch?v=${id}`,
      embedUrl: `https://www.youtube.com/embed/${id}`,
    };
  });
}
