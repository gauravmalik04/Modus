import { useCallback, useEffect, useState } from 'react';
import * as api from '../api/endpoints.js';
import { fillWithCatalog, isDefaultPlaylist } from '../lib/defaultPlaylist.js';

const songsOf = (res) => (Array.isArray(res.songs) ? res.songs : res.playlist?.songs || []);

/**
 * One playlist and its populated songs, by id. An empty default playlist is
 * filled from the catalog. Results are tagged with the id they belong to, so
 * navigating between playlists reports `loading` until the new one arrives.
 * With a falsy id nothing is fetched and `loading` is false.
 */
export default function usePlaylist(id) {
  const [result, setResult] = useState({ id: null, playlist: null, songs: [], error: null });

  useEffect(() => {
    if (!id) return undefined;
    let cancelled = false;

    (async () => {
      try {
        let res = await api.getPlaylist(id);
        if (isDefaultPlaylist(res.playlist) && songsOf(res).length === 0) {
          try {
            res = await fillWithCatalog(res.playlist._id || res.playlist.id);
          } catch (err) {
            console.warn('Could not auto-populate the default playlist:', err);
          }
        }
        if (!cancelled) setResult({ id, playlist: res.playlist, songs: songsOf(res), error: null });
      } catch (error) {
        if (!cancelled) setResult({ id, playlist: null, songs: [], error });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const remove = useCallback(() => api.deletePlaylist(id), [id]);

  const ready = !id || result.id === id;
  return {
    playlist: id && ready ? result.playlist : null,
    songs: id && ready ? result.songs : [],
    loading: Boolean(id) && !ready,
    error: id && ready ? result.error : null,
    remove,
  };
}
