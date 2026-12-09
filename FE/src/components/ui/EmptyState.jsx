import { cx } from '../../lib/cx.js';
import Icon from './Icon.jsx';

/** Centered placeholder for empty lists and failed loads. Put action buttons in children. */
export default function EmptyState({ icon = 'inbox', title, children, tone = 'neutral', className }) {
  return (
    <div
      className={cx(
        'flex flex-col items-center gap-3 rounded-lg border border-dashed px-6 py-12 text-center',
        tone === 'error' ? 'border-error/40 bg-error-container/30' : 'border-outline-variant bg-surface-container',
        className,
      )}
    >
      <Icon name={icon} className={cx('text-4xl', tone === 'error' ? 'text-error' : 'text-secondary')} />
      <h2 className="font-display text-xl font-bold tracking-heading text-on-surface">{title}</h2>
      {children && <div className="max-w-md text-sm text-on-surface-variant">{children}</div>}
    </div>
  );
}
