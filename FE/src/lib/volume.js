/** Material icon for a 0-1 volume level. */
export function volumeIcon(volume) {
  if (volume <= 0) return 'volume_off';
  if (volume < 0.4) return 'volume_mute';
  if (volume < 0.75) return 'volume_down';
  return 'volume_up';
}

/** Spoken value for the seek slider: "1:15 of 4:23" (times are preformatted). */
export const seekLabel = (elapsedText, totalText) => `${elapsedText} of ${totalText}`;
