import { cx } from '../../lib/cx.js';

// Score (0-4) -> label and styling. Weak is the only red; stronger steps fill with the accent.
const LEVELS = [
  { label: null, bar: '', text: 'text-secondary' },
  { label: 'WEAK', bar: 'bg-error', text: 'text-error' },
  { label: 'FAIR', bar: 'bg-primary/40', text: 'text-on-surface-variant' },
  { label: 'GOOD', bar: 'bg-primary/70', text: 'text-primary' },
  { label: 'STRONG', bar: 'bg-primary', text: 'text-primary' },
];

/** Four-segment password strength indicator. `score` is 0-4 (see passwordStrength). */
export default function StrengthMeter({ score }) {
  const level = LEVELS[score] ?? LEVELS[0];
  return (
    <div className="flex flex-col gap-1.5" aria-live="polite">
      <div className="flex gap-1.5">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={cx('h-1.5 flex-1 rounded-full transition-colors', i < score ? level.bar : 'bg-surface-container-highest')} />
        ))}
      </div>
      <span className={cx('font-mono text-[11px] uppercase tracking-wider', level.text)}>
        {level.label ? `Strength: ${level.label}` : 'Strength: required (8+ chars)'}
      </span>
    </div>
  );
}
