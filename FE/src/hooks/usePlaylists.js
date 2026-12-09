import { useCallback, useEffect, useState } from 'react';
import * as api from '../api/endpoints.js';
import { ensureDefaultPlaylist } from '../lib/defaultPlaylist.js';

/** The signed-in user's playlists, with the default playlist guaranteed present. */
export default function usePlaylists() {
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const data = await api.getPlaylists();
        const list = Array.isArray(data.playlists) ? data.playlists : [];
        const { playlists: withDefault } = await ensureDefaultPlaylist(list);
        if (!cancelled) {
          setPlaylists(withDefault);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) setError(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const reload = useCallback(() => {
    setLoading(true);
    setReloadKey((k) => k + 1);
  }, []);

  const remove = useCallback(async (id) => {
    await api.deletePlaylist(id);
    setPlaylists((list) => list.filter((p) => p._id !== id));
  }, []);

  const createStarter = useCallback(async () => {
    const { playlists: next } = await ensureDefaultPlaylist([], { tags: ['Mix', 'Default'] });
    if (next.length === 0) throw new Error('No songs are available to build a starter playlist.');
    setPlaylists((list) => [...next, ...list]);
  }, []);

  return { playlists, loading, error, reload, remove, createStarter };
}
