import { MOOD_COLORS, PRESET_KEYS } from './moods.js';

/** "C#" + "minor" -> "C# minor"; null when the key is unknown. */
export function formatKey(key, mode) {
  if (!key) return null;
  return mode ? `${key} ${mode}` : key;
}

export const formatBpm = (bpm) => (typeof bpm === 'number' ? String(Math.round(bpm)) : null);

export const formatLoudness = (lufs) => (typeof lufs === 'number' ? `${lufs.toFixed(1)} LUFS` : null);

/** Release date as stored: "YYYY-MM-DD" or "YYYY". */
export const formatReleased = (date) => (date ? String(date) : null);

const FEATURE_BARS = [
  ['energy', 'Energy'],
  ['danceability', 'Danceability'],
  ['happiness', 'Happiness'],
  ['acousticness', 'Acousticness'],
  ['vocalness', 'Vocals'],
  ['electronicness', 'Electronic'],
];

/** 0-1 audio features that the song actually has, in display order. */
export function featureBars(song) {
  return FEATURE_BARS.map(([key, label]) => ({ key, label, value: song?.features?.[key] })).filter((f) => typeof f.value === 'number');
}

/** The six mood scores (0-1) with their label and hue, highest first. */
export function moodScores(song) {
  return PRESET_KEYS.map((key) => ({
    key,
    label: MOOD_COLORS[key].label,
    hue: MOOD_COLORS[key].hue,
    value: Number(song?.presets?.[key]) || 0,
  })).sort((a, b) => b.value - a.value);
}
