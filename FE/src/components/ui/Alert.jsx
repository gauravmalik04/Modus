import { cx } from '../../lib/cx.js';
import Icon from './Icon.jsx';

const TONES = {
  error: { box: 'border-error/40 bg-error-container text-on-error-container', icon: 'error', role: 'alert' },
  success: { box: 'border-primary/40 bg-primary-container/30 text-on-primary-container', icon: 'check_circle', role: 'status' },
};

/** Inline status banner. Errors are announced assertively, success politely. */
export default function Alert({ tone = 'error', className, children }) {
  const { box, icon, role } = TONES[tone] ?? TONES.error;
  return (
    <div role={role} className={cx('flex items-start gap-2.5 rounded-lg border px-3 py-2.5 text-sm', box, className)}>
      <Icon name={icon} className="mt-px text-lg" />
      <span>{children}</span>
    </div>
  );
}
