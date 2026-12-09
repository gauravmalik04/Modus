import { Link } from 'react-router-dom';
import { cx } from '../../lib/cx.js';
import Icon from './Icon.jsx';

/**
 * Pill-shaped navigation control. `items` are { to, label, icon?, active }; the
 * caller decides which is active (Library is active for /playlists/* too).
 * `fill` stretches the pills to share the full width (the phone layout).
 */
export default function SegmentedNav({ items, label = 'Primary', className, fill = false }) {
  return (
    <nav aria-label={label} className={cx('flex items-center gap-1 rounded-full border border-outline-variant bg-surface-container-high/60 p-1', className)}>
      {items.map(({ to, label: text, icon, active }) => (
        <Link
          key={to}
          to={to}
          aria-current={active ? 'page' : undefined}
          className={cx(
            'flex items-center justify-center gap-2 rounded-full px-5 py-2 text-sm transition-all duration-200',
            fill && 'flex-1',
            active
              ? 'bg-primary font-semibold text-on-primary shadow-emerald-subtle'
              : 'font-medium text-on-surface-variant hover:bg-surface-container-highest hover:text-on-surface',
          )}
        >
          {icon && <Icon name={icon} filled={active} className="text-[18px]" />}
          {text}
        </Link>
      ))}
    </nav>
  );
}
