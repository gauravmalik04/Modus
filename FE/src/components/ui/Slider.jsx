import { useRef } from 'react';
import { cx } from '../../lib/cx.js';
import { clamp01, fractionFromPointer, valueForKey } from '../../lib/slider.js';

/**
 * Horizontal slider for the player's seek bar and volume. `value` is a fraction
 * (0-1) and onChange receives one. Supports click, drag (pointer capture) and
 * the keyboard (arrows, Page keys, Home/End). `valueText` is the spoken value,
 * e.g. "1:15 of 4:23".
 */
export default function Slider({ value, onChange, label, valueText, step = 0.05, size = 'md', disabled = false, className }) {
  const trackRef = useRef(null);
  const fraction = clamp01(value);

  const update = (clientX) => {
    if (!trackRef.current) return;
    onChange(fractionFromPointer(clientX, trackRef.current.getBoundingClientRect()));
  };

  return (
    <div
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(fraction * 100)}
      aria-valuetext={valueText}
      aria-disabled={disabled || undefined}
      className={cx('flex h-6 cursor-pointer touch-none items-center rounded-full', disabled && 'pointer-events-none opacity-50', className)}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture?.(e.pointerId);
        update(e.clientX);
      }}
      onPointerMove={(e) => {
        if (e.buttons === 1) update(e.clientX);
      }}
      onKeyDown={(e) => {
        const next = valueForKey(e.key, fraction, step);
        if (next !== null) {
          e.preventDefault();
          onChange(next);
        }
      }}
    >
      <div
        ref={trackRef}
        className={cx(
          'relative w-full rounded-full border border-outline-variant bg-surface-container-highest',
          size === 'sm' ? 'h-1.5' : 'h-2.5',
        )}
      >
        <div className="absolute inset-y-0 left-0 rounded-full bg-primary" style={{ width: `${fraction * 100}%` }} />
        <div
          className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary bg-on-surface"
          style={{ left: `${fraction * 100}%` }}
        />
      </div>
    </div>
  );
}
