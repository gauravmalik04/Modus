/**
 * Mood palette and helpers, shared by the playlist view, library and player
 * (previously duplicated in playlist_view.js and player.js).
 */

export const PRESET_KEYS = ['romantic', 'energetic', 'thrill', 'chill', 'feel_good', 'melancholic'];

/**
 * One hue per mood, used as a data colour on the sand surfaces (chip tint, score
 * bars, queue scores). Each is a 700-level tone so it reads on the sand
 * surfaces (tested for contrast and for being distinguishable from the others).
 * `mix` is the wine brand accent, for playlists with no dominant mood.
 */
export const MOOD_COLORS = {
  romantic: { hue: '#be185d', label: 'Romantic' },
  energetic: { hue: '#c2410c', label: 'Energetic' },
  thrill: { hue: '#7e22ce', label: 'Thrill' },
  chill: { hue: '#0e7490', label: 'Chill' },
  feel_good: { hue: '#854d0e', label: 'Feel Good' },
  melancholic: { hue: '#1d4ed8', label: 'Melancholic' },
  mix: { hue: '#7a1f33', label: 'Mix' },
};

/**
 * Style for a mood key or free-form tag ("Romantic 82", "feel good", "Default").
 * Unknown tags get hue null and key 'other'.
 */
export function getMoodStyle(keyOrName) {
  const normalized = String(keyOrName).toLowerCase().replace(/[^a-z0-9]/g, '_');
  for (const [key, style] of Object.entries(MOOD_COLORS)) {
    if (normalized.includes(key)) return { ...style, key };
  }
  return { hue: null, label: String(keyOrName), key: 'other' };
}

/**
 * The preset a song scores highest on, with the score as 0-100.
 * Defaults to feel_good with 0 when the song has no preset data.
 */
export function getSongTopMood(song) {
  let key = 'feel_good';
  let best = 0;
  for (const preset of PRESET_KEYS) {
    const value = Number(song?.presets?.[preset] ?? 0);
    if (value > best) {
      best = value;
      key = preset;
    }
  }
  return { key, score: Math.round(best * 100) };
}

/** Normalizes a mood name/tag to a CSS-friendly key (feel good -> feel_good). */
export function toMoodKey(value) {
  return String(value).toLowerCase().trim().replace(/\s+/g, '_');
}

/**
 * Hue for a mood key or tag in the dark theme, or null for tags that aren't a
 * mood (those render as neutral chips). Chips draw this as a tinted background,
 * border and text rather than a saturated fill.
 */
export function moodHue(keyOrName) {
  const style = getMoodStyle(keyOrName);
  return style.hue;
}
