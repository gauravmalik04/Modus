import { MOOD_COLORS } from '../../lib/moods.js';

/** The six sequencing algorithms (mood presets) in display order. `key` matches song.presets and PRESET_THRESHOLDS. */
export const ALGORITHMS = [
  { key: 'romantic', label: 'Romantic', icon: 'favorite' },
  { key: 'energetic', label: 'Energetic', icon: 'bolt' },
  { key: 'thrill', label: 'Thrill', icon: 'rocket_launch' },
  { key: 'chill', label: 'Chill', icon: 'ac_unit' },
  { key: 'feel_good', label: 'Feel Good', icon: 'sentiment_very_satisfied' },
  { key: 'melancholic', label: 'Melancholic', icon: 'cloud' },
];

/** "feel_good" -> "FEEL GOOD" */
export const prettyAlgorithm = (key) => key.replace(/_/g, ' ').toUpperCase();

/** Total length of a song list as "12M 28S" (the sequencer's header format). */
export function minutesAndSeconds(songs) {
  const totalMs = songs.reduce((sum, s) => sum + (Number(s.duration_ms) || 0), 0);
  return `${Math.floor(totalMs / 60000)}M ${Math.floor((totalMs % 60000) / 1000)}S`;
}

export const percent = (value) => (typeof value === 'number' ? `${Math.round(value * 100)}%` : null);

/** Display hue of an algorithm, shared with the mood palette. */
export const algorithmHue = (key) => (MOOD_COLORS[key] ?? MOOD_COLORS.mix).hue;
