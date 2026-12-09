import { cx } from '../../lib/cx.js';

/** Material Symbols glyph. Decorative by default (aria-hidden); pass `label` to expose it. */
export default function Icon({ name, filled = false, label, className }) {
  return (
    <span
      className={cx('material-symbols-outlined leading-none select-none', className)}
      style={filled ? { fontVariationSettings: "'FILL' 1" } : undefined}
      aria-hidden={label ? undefined : 'true'}
      aria-label={label}
      role={label ? 'img' : undefined}
    >
      {name}
    </span>
  );
}
