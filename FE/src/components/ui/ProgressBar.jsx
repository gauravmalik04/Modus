import { cx } from '../../lib/cx.js';
import { clamp01 } from '../../lib/slider.js';

/** Read-only progress track. `value` is a fraction (0-1); `color` overrides the emerald fill (e.g. a mood hue). */
export default function ProgressBar({ value, label = 'Progress', color, className }) {
  const fraction = clamp01(value);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(fraction * 100)}
      className={cx('h-1 w-full overflow-hidden bg-surface-container-highest', className)}
    >
      <div
        className={cx('h-full transition-[width] duration-1000 ease-linear', !color && 'bg-primary')}
        style={{ width: `${fraction * 100}%`, backgroundColor: color }}
      />
    </div>
  );
}
