import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPlayerState, playerReducer } from '../lib/playerReducer.js';

/**
 * Player queue and transport state. Replaces playerLauncher.js and the hand-off
 * through sessionStorage['modus_player_queue']. The queue, track index, shuffle,
 * repeat and volume are mirrored to sessionStorage so a refresh on /player keeps
 * them (same shape as the legacy key); elapsed time and play/pause are not.
 *
 * The playback clock runs here whenever a queue is playing (the full player and the
 * mini player both read it). App.jsx remounts this provider on sign-in/out, which resets it.
 */

const STORAGE_KEY = 'modus_player_queue';

function loadStored() {
  try {
    const queue = JSON.parse(sessionStorage.getItem(STORAGE_KEY));
    return queue && Array.isArray(queue.songs) && queue.songs.length > 0 ? createPlayerState(queue) : null;
  } catch {
    return null;
  }
}

function persist(state) {
  try {
    if (!state) {
      sessionStorage.removeItem(STORAGE_KEY);
      return;
    }
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        playlist: state.playlist,
        songs: state.songs,
        currentIndex: state.index,
        shuffle: state.shuffle,
        repeat: state.repeat,
        volume: state.volume,
      }),
    );
  } catch {
    // Storage full or blocked: the in-memory queue still works.
  }
}

const PlayerContext = createContext(null);

export function PlayerProvider({ children }) {
  const [queue, dispatch] = useReducer(playerReducer, undefined, loadStored);

  const hasQueue = queue !== null;
  const { playlist, songs, index, shuffle, repeat, volume } = queue ?? {};
  useEffect(() => {
    persist(hasQueue ? { playlist, songs, index, shuffle, repeat, volume } : null);
  }, [hasQueue, playlist, songs, index, shuffle, repeat, volume]);

  // The simulated playback clock lives here, not in a page, so playback keeps
  // going while the user browses and the mini player stays in sync.
  const isPlaying = queue?.isPlaying ?? false;
  useEffect(() => {
    if (!isPlaying) return undefined;
    const id = setInterval(() => dispatch({ type: 'TICK', rand: Math.random() }), 1000);
    return () => clearInterval(id);
  }, [isPlaying]);

  const startQueue = useCallback((pl, trackList, startIndex = 0) => {
    if (!trackList?.length) return false;
    dispatch({
      type: 'START',
      payload: {
        playlist: {
          id: pl._id || pl.id,
          name: pl.name,
          coverImage: pl.coverImage,
          topMood: pl.topMood,
          tags: pl.tags,
        },
        songs: trackList,
        currentIndex: startIndex,
      },
    });
    return true;
  }, []);

  const controls = useMemo(
    () => ({
      clear: () => dispatch({ type: 'CLEAR' }),
      togglePlay: () => dispatch({ type: 'TOGGLE_PLAY' }),
      next: () => dispatch({ type: 'NEXT', rand: Math.random() }),
      prev: () => dispatch({ type: 'PREV', rand: Math.random() }),
      select: (i) => dispatch({ type: 'SELECT', index: i }),
      seek: (fraction) => dispatch({ type: 'SEEK', fraction }),
      toggleShuffle: () => dispatch({ type: 'TOGGLE_SHUFFLE' }),
      cycleRepeat: () => dispatch({ type: 'CYCLE_REPEAT' }),
      setVolume: (v) => dispatch({ type: 'SET_VOLUME', volume: v }),
    }),
    [],
  );

  const value = useMemo(() => ({ queue, startQueue, controls }), [queue, startQueue, controls]);
  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used inside <PlayerProvider>');
  return ctx;
}

/** Returns play(playlist, songs, startIndex): loads the queue and opens /player. */
export function useLaunchPlayer() {
  const { startQueue } = usePlayer();
  const navigate = useNavigate();
  return useCallback(
    (playlist, songs, startIndex = 0) => {
      if (startQueue(playlist, songs, startIndex)) navigate('/player');
    },
    [startQueue, navigate],
  );
}
