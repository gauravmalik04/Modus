import { cx } from '../../lib/cx.js';
import Icon from './Icon.jsx';

/** Mood score pill: "MS: 89". `score` is 0-100. */
export default function ScoreBadge({ score, className }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 rounded border border-primary/40 bg-surface-container-high/95 px-2 py-0.5 font-mono text-[11px] font-bold text-primary',
        className,
      )}
      title="Mood score"
    >
      <Icon name="graphic_eq" filled className="text-xs" />
      MS: {score}
    </span>
  );
}
