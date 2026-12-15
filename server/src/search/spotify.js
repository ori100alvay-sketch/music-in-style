import { upstreamError } from '../http.js';

// Spotify Web API with the Client Credentials flow (server only, no user sign-in).
// Since February 2026 search returns at most 10 items and popularity fields are gone.
export function createSpotify({ fetch, clientId, clientSecret, now = Date.now }) {
  let token = null;
  let tokenExpires = 0;

  async function getToken() {
    if (token && now() < tokenExpires - 60_000) return token;
    const res = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: 'grant_type=client_credentials',
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw await upstreamError('Spotify sign-in', res);
    const data = await res.json();
    token = data.access_token;
    tokenExpires = now() + (Number(data.expires_in) || 3600) * 1000;
    return token;
  }

  async function search(q, { limit, market }) {
    const url = new URL('https://api.spotify.com/v1/search');
    url.searchParams.set('q', q);
    url.searchParams.set('type', 'track');
    url.searchParams.set('limit', String(Math.min(limit, 10)));
    if (market) url.searchParams.set('market', market);
    let res = await fetch(url, { headers: { Authorization: `Bearer ${await getToken()}` }, signal: AbortSignal.timeout(8000) });
    if (res.status === 401) {
      token = null;
      res = await fetch(url, { headers: { Authorization: `Bearer ${await getToken()}` }, signal: AbortSignal.timeout(8000) });
    }
    if (!res.ok) throw await upstreamError('Spotify', res);
    const data = await res.json();
    return (data.tracks?.items || []).filter(Boolean).map((x) => ({
      source: 'spotify',
      id: x.id,
      title: x.name,
      artist: (x.artists || []).map((a) => a.name).join(', '),
      album: x.album?.name || null,
      artwork: x.album?.images?.[0]?.url || null,
      durationMs: Number.isFinite(x.duration_ms) ? x.duration_ms : null,
      previewUrl: x.preview_url || null,
      url: x.external_urls?.spotify || null,
      releaseDate: x.album?.release_date || null,
    }));
  }

  return { search };
}
