/** Duration formatting helpers (previously copy-pasted across the page scripts). */

const pad2 = (n) => String(n).padStart(2, '0');
const toSeconds = (ms) => Math.floor((Number(ms) || 0) / 1000);

/** Track length: 215000 -> "3:35" */
export function formatDuration(ms) {
  const total = toSeconds(ms);
  return `${Math.floor(total / 60)}:${pad2(total % 60)}`;
}

/** Playlist length for headers: "3:35" or "1:02:03" */
export function formatTotalDuration(ms) {
  const total = toSeconds(ms);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  if (hours > 0) return `${hours}:${pad2(minutes)}:${pad2(seconds)}`;
  return `${minutes}:${pad2(seconds)}`;
}

/** Short label for library cards: "1h 12m" or "45m" */
export function formatDurationLabel(ms) {
  const total = toSeconds(ms);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

/** Player clock from seconds: 75 -> "1:15" */
export function formatClock(seconds) {
  const s = Math.floor(Number(seconds) || 0);
  return `${Math.floor(s / 60)}:${pad2(s % 60)}`;
}
