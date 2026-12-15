// Join the same song from several sources into one result with a link per source.
export function norm(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-֑ͯ-ׇ]/g, '') // accents, Hebrew niqqud
    .replace(/\(.*?\)|\[.*?\]/g, ' ')
    .replace(/\b(feat|ft|featuring)\b.*$/g, ' ')
    .replace(/\b(official|music|lyric|lyrics|video|audio|clip|hd|4k|live)\b/g, ' ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const firstArtist = (a) => norm(String(a || '').split(/,|&| x | and /i)[0]);

export function mergeResults(lists, limit) {
  const merged = [];
  const byKey = new Map();
  const add = (item, target) => {
    if (!target) {
      target = {
        title: item.title,
        artist: item.artist,
        album: item.album || null,
        artwork: item.artwork || null,
        durationMs: item.durationMs ?? null,
        previewUrl: item.previewUrl || null,
        previewSource: item.previewUrl ? item.source : null,
        links: {},
        ids: {},
        sources: [],
      };
      merged.push(target);
    }
    target.links[item.source] = item.url;
    target.ids[item.source] = item.id;
    if (item.embedUrl) target.embedUrl = item.embedUrl;
    if (!target.sources.includes(item.source)) target.sources.push(item.source);
    target.album ||= item.album || null;
    target.artwork ||= item.artwork || null;
    target.durationMs ??= item.durationMs ?? null;
    if (!target.previewUrl && item.previewUrl) { target.previewUrl = item.previewUrl; target.previewSource = item.source; }
    return target;
  };

  const ordered = ['apple', 'spotify'];
  for (const source of ordered) {
    for (const item of lists[source] || []) {
      const key = `${norm(item.title)}|${firstArtist(item.artist)}`;
      const t = add(item, byKey.get(key));
      byKey.set(key, t);
    }
  }
  // YouTube titles look like "Artist - Song (Official Video)", so match by containment.
  for (const item of lists.youtube || []) {
    const yt = norm(item.title);
    const ch = norm(item.artist);
    const hit = merged.find((m) => {
      if (m.links.youtube) return false;
      const t = norm(m.title);
      const a = firstArtist(m.artist);
      return t && yt.includes(t) && (yt.includes(a) || ch.includes(a) || a.includes(ch));
    });
    add(item, hit);
  }
  return merged.slice(0, limit);
}
