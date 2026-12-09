import { formatDurationLabel } from './format.js';
import { isDefaultPlaylist } from './playlistMeta.js';

/** Case-insensitive match on name, tags, description and top mood. An empty query keeps everything. */
export function filterPlaylists(playlists, query) {
  const needle = query.trim().toLowerCase();
  if (!needle) return playlists;
  return playlists.filter((p) => {
    const haystack = [p.name, p.description, p.topMood?.name, ...(Array.isArray(p.tags) ? p.tags : [])];
    return haystack.some((value) => typeof value === 'string' && value.toLowerCase().includes(needle));
  });
}

/**
 * Sort without mutating. 'mood': highest top-mood score first.
 * 'recent' (default): the default playlist stays first, then newest first.
 */
export function sortPlaylists(playlists, mode) {
  const list = [...playlists];
  if (mode === 'mood') {
    return list.sort((a, b) => (b.topMood?.score || 0) - (a.topMood?.score || 0));
  }
  return list.sort((a, b) => {
    if (isDefaultPlaylist(a) !== isDefaultPlaylist(b)) return isDefaultPlaylist(a) ? -1 : 1;
    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
  });
}

/** Stable catalogue label for a playlist: "SET #03-B" from its position and id. */
export function setLabel(playlist, index) {
  const id = String(playlist._id || playlist.id || '');
  const letter = String.fromCharCode(65 + (parseInt(id.slice(-2), 16) % 26 || 0));
  return `SET #${String(index + 1).padStart(2, '0')}-${letter}`;
}

export const trackCountOf = (p) => p.trackCount ?? (Array.isArray(p.songs) ? p.songs.length : 0);

/** Totals shown in the library's status bar. */
export function libraryStats(playlists) {
  const tracks = playlists.reduce((sum, p) => sum + trackCountOf(p), 0);
  const totalMs = playlists.reduce((sum, p) => sum + (Number(p.totalDurationMs) || 0), 0);
  return { playlists: playlists.length, tracks, runtime: formatDurationLabel(totalMs) };
}
