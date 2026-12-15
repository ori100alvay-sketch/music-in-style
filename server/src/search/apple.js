import { upstreamError } from '../http.js';

// Apple's iTunes Search API: no key needed. Apple asks for roughly 20 calls a minute at most,
// so results are cached by the search route.
export async function searchApple(q, { fetch, country, limit }) {
  const url = new URL('https://itunes.apple.com/search');
  url.searchParams.set('term', q);
  url.searchParams.set('country', country);
  url.searchParams.set('media', 'music');
  url.searchParams.set('entity', 'song');
  url.searchParams.set('limit', String(Math.min(limit, 50)));
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw await upstreamError('Apple', res);
  const data = await res.json();
  return (data.results || [])
    .filter((x) => x && x.trackName && (x.kind === 'song' || x.wrapperType === 'track'))
    .map((x) => ({
      source: 'apple',
      id: String(x.trackId ?? ''),
      title: x.trackName,
      artist: x.artistName || '',
      album: x.collectionName || null,
      artwork: x.artworkUrl100 ? x.artworkUrl100.replace(/\/\d+x\d+bb\./, '/600x600bb.') : null,
      durationMs: Number.isFinite(x.trackTimeMillis) ? x.trackTimeMillis : null,
      previewUrl: x.previewUrl || null,
      url: x.trackViewUrl || null,
      releaseDate: x.releaseDate || null,
    }));
}
