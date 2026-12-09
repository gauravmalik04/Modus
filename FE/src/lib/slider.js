/** Pure helpers for the Slider component (value is a fraction from 0 to 1). */

export const clamp01 = (n) => Math.max(0, Math.min(1, Number.isFinite(n) ? n : 0));

/** Fraction along a horizontal track for a pointer x position. */
export function fractionFromPointer(clientX, rect) {
  if (!rect.width) return 0;
  return clamp01((clientX - rect.left) / rect.width);
}

/**
 * New value for a keyboard press on a slider, or null when the key isn't one
 * the slider handles. Arrows move by `step`, Page keys by 2x, Home/End jump.
 */
export function valueForKey(key, value, step = 0.05) {
  switch (key) {
    case 'ArrowRight':
    case 'ArrowUp':
      return clamp01(value + step);
    case 'ArrowLeft':
    case 'ArrowDown':
      return clamp01(value - step);
    case 'PageUp':
      return clamp01(value + step * 2);
    case 'PageDown':
      return clamp01(value - step * 2);
    case 'Home':
      return 0;
    case 'End':
      return 1;
    default:
      return null;
  }
}
