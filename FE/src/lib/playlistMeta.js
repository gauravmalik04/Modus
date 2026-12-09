/** Dependency-free playlist helpers (safe to import anywhere, including tests). */

export const DEFAULT_PLAYLIST_NAME = 'Dummy Playlist';

/** The auto-created starter playlist holding the song catalog. */
export const isDefaultPlaylist = (p) => Boolean(p && (p.isDefault || p.name === DEFAULT_PLAYLIST_NAME));
