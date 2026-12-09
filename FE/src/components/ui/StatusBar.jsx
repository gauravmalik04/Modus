import { cx } from '../../lib/cx.js';

/** Horizontal readout rail (the mockup's telemetry strip). Fill it with <Stat>s. */
export default function StatusBar({ className, children }) {
  return (
    <div
      className={cx(
        'flex flex-col items-center justify-between gap-4 rounded-lg border border-outline-variant bg-surface-container p-4 font-mono text-xs text-on-surface-variant sm:flex-row',
        className,
      )}
    >
      {children}
    </div>
  );
}

/** One readout: "Label: value". `live` shows a pulsing dot first. */
export function Stat({ label, value, live = false, accent = false }) {
  return (
    <span className="flex items-center gap-2">
      {live && <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-primary" aria-hidden="true" />}
      <span>
        {label}: <strong className={accent ? 'text-primary' : 'text-on-surface'}>{value}</strong>
      </span>
    </span>
  );
}

/** Thin vertical divider between stats; hidden on small screens. */
export function StatDivider() {
  return (
    <span className="hidden text-outline md:inline" aria-hidden="true">
      |
    </span>
  );
}
