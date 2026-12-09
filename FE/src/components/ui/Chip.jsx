import { cx } from '../../lib/cx.js';
import { moodHue } from '../../lib/moods.js';

const BASE =
  'inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wide';

const VARIANTS = {
  muted: 'border-outline-variant bg-surface-container-high text-on-surface-variant',
  accent: 'border-outline-variant bg-surface-container-high text-primary',
};

/** Small mono tag. `accent` is emerald text, `muted` secondary text. */
export function Chip({ variant = 'muted', className, children, ...rest }) {
  return (
    <span className={cx(BASE, VARIANTS[variant], className)} {...rest}>
      {children}
    </span>
  );
}

/**
 * Chip for a mood name or tag ("Romantic 82", "Feel Good"). Moods draw a tinted
 * fill, border and text in their hue; any other tag falls back to a muted chip.
 */
export function MoodChip({ mood, className, children }) {
  const hue = moodHue(mood);
  if (!hue) return <Chip className={className}>{children ?? mood}</Chip>;

  return (
    <span
      className={cx(BASE, className)}
      style={{
        color: hue,
        borderColor: `color-mix(in srgb, ${hue} 45%, transparent)`,
        backgroundColor: `color-mix(in srgb, ${hue} 12%, transparent)`,
      }}
    >
      {children ?? mood}
    </span>
  );
}

export default Chip;
