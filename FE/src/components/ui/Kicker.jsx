import { cx } from '../../lib/cx.js';

/** Mono "telemetry" label with a status dot: ● COLLECTION // CURATED SESSIONS */
export default function Kicker({ pulse = true, className, children }) {
  return (
    <div className={cx('flex items-center gap-2.5 font-mono text-xs uppercase tracking-wider text-on-surface-variant', className)}>
      <span className={cx('h-2 w-2 shrink-0 rounded-full bg-primary', pulse && 'animate-pulse')} aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}
