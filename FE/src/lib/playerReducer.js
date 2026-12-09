/**
 * Pure state machine for the (simulated) player. Ported from the imperative code
 * in player.js; keeping it pure makes the transport rules unit-testable.
 *
 * State: { playlist, songs, index, elapsed, isPlaying, shuffle, repeat, volume }
 *   elapsed  seconds played in the current track
 *   repeat   'off' | 'one' | 'all'
 *
 * Actions that need randomness carry it in (`rand`, 0..1) so the reducer stays pure.
 */

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

export function createPlayerState({ playlist, songs, currentIndex = 0, shuffle = false, repeat = 'off', volume = 0.75 }) {
  return {
    playlist: playlist ?? {},
    songs,
    index: clamp(Number(currentIndex) || 0, 0, songs.length - 1),
    elapsed: 0,
    isPlaying: true, // auto-play on open
    shuffle: Boolean(shuffle),
    repeat,
    volume: Number(volume),
  };
}

export const durationOf = (state) => Math.floor((Number(state.songs[state.index]?.duration_ms) || 0) / 1000);

/** Index of the track `direction` (+1/-1) away, or null when the queue has ended. */
function neighbour(state, direction, rand) {
  const { songs, index, shuffle, repeat } = state;
  if (shuffle) {
    const pick = Math.floor(rand * songs.length);
    return pick === index && songs.length > 1 ? (pick + 1) % songs.length : pick;
  }
  const next = index + direction;
  if (next < 0) return repeat === 'all' ? songs.length - 1 : null;
  if (next >= songs.length) return repeat === 'all' ? 0 : null;
  return next;
}

function trackEnded(state, rand) {
  if (state.repeat === 'one') return { ...state, elapsed: 0 };
  const next = neighbour(state, 1, rand);
  if (next === null) return { ...state, elapsed: durationOf(state), isPlaying: false };
  return { ...state, index: next, elapsed: 0 };
}

export function playerReducer(state, action) {
  switch (action.type) {
    case 'START':
      return createPlayerState(action.payload);
    case 'CLEAR':
      return null;
    default:
      break;
  }
  if (!state) return state;

  switch (action.type) {
    case 'TICK': {
      if (!state.isPlaying) return state;
      const elapsed = state.elapsed + 1;
      if (elapsed >= durationOf(state)) return trackEnded(state, action.rand);
      return { ...state, elapsed };
    }
    case 'TOGGLE_PLAY':
      return { ...state, isPlaying: !state.isPlaying };
    case 'NEXT': {
      const next = neighbour(state, 1, action.rand);
      return next === null ? state : { ...state, index: next, elapsed: 0 };
    }
    case 'PREV': {
      // More than 3 seconds in: restart the track instead of going back.
      if (state.elapsed > 3) return { ...state, elapsed: 0 };
      const prev = neighbour(state, -1, action.rand);
      return prev === null ? { ...state, elapsed: 0 } : { ...state, index: prev, elapsed: 0 };
    }
    case 'SELECT':
      return action.index === state.index ? state : { ...state, index: action.index, elapsed: 0 };
    case 'SEEK':
      return { ...state, elapsed: Math.floor(clamp(action.fraction, 0, 1) * durationOf(state)) };
    case 'TOGGLE_SHUFFLE':
      return { ...state, shuffle: !state.shuffle };
    case 'CYCLE_REPEAT': {
      const order = { off: 'one', one: 'all', all: 'off' };
      return { ...state, repeat: order[state.repeat] ?? 'off' };
    }
    case 'SET_VOLUME':
      return { ...state, volume: clamp(action.volume, 0, 1) };
    default:
      return state;
  }
}
