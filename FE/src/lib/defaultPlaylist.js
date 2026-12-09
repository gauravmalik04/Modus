/**
 * The "Dummy Playlist": a default starter playlist holding the song catalog.
 * Three legacy pages (library, playlist view, sequencer) each carried their own
 * copy of this logic; it now lives here.
 */

import * as api from '../api/endpoints.js';
import { DEFAULT_COVER_REF } from './cover.js';
import { DEFAULT_PLAYLIST_NAME, isDefaultPlaylist } from './playlistMeta.js';

export { DEFAULT_PLAYLIST_NAME, isDefaultPlaylist };

const CATALOG_LIMIT = 50;

const playlistId = (p) => p?._id || p?.id;

const songCount = (p) => p?.songs?.length || p?.trackCount || 0;

async function catalogSongIds() {
  const data = await api.getSongs('', CATALOG_LIMIT);
  return (data.songs || []).map((s) => s._id || s.id);
}

/** Adds the whole catalog to an (empty) playlist one song at a time, then returns it refreshed. */
export async function fillWithCatalog(id) {
  const songIds = await catalogSongIds();
  for (const songId of songIds) {
    try {
      await api.addSong(id, songId);
    } catch {
      // A song that fails to add shouldn't block the rest.
    }
  }
  return api.getPlaylist(id);
}

/**
 * Makes sure the list contains a populated default playlist.
 * Returns { playlists, dummy } and never throws: on failure the original list
 * comes back untouched.
 */
export function ensureDefaultPlaylist(playlists, options) {
  // Share one run between concurrent callers (React StrictMode runs effects twice in
  // development) so the default playlist can't be created twice.
  if (!inFlight) {
    inFlight = runEnsure(playlists, options).finally(() => {
      inFlight = null;
    });
  }
  return inFlight;
}

let inFlight = null;

async function runEnsure(playlists, { tags = ['Mix', 'Default', 'Demo'] } = {}) {
  let dummy = playlists.find(isDefaultPlaylist);
  if (dummy && songCount(dummy) > 0) return { playlists, dummy };

  try {
    if (!dummy) {
      const songIds = await catalogSongIds();
      if (songIds.length === 0) return { playlists, dummy: null };

      const res = await api.createPlaylist({
        name: DEFAULT_PLAYLIST_NAME,
        description: 'Default curated starter playlist — ready to sequence.',
        coverImage: DEFAULT_COVER_REF,
        tags,
        isDefault: true,
        songIds,
      });
      dummy = res.playlist || res;
      return { playlists: [dummy, ...playlists], dummy };
    }

    const refreshed = await fillWithCatalog(playlistId(dummy));
    const filled = refreshed.playlist || refreshed;
    return {
      playlists: playlists.map((p) => (playlistId(p) === playlistId(dummy) ? filled : p)),
      dummy: filled,
    };
  } catch (err) {
    console.warn('Could not create or fill the default playlist:', err);
    return { playlists, dummy };
  }
}
