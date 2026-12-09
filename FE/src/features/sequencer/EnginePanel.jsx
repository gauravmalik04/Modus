import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Icon from '../../components/ui/Icon.jsx';
import Kicker from '../../components/ui/Kicker.jsx';
import { cx } from '../../lib/cx.js';
import { ALGORITHMS, algorithmHue } from './algorithms.js';

/** Middle panel: algorithm picker and the Generate button. */
export default function EnginePanel({ algorithm, onSelect, onGenerate, generating }) {
  return (
    <Card as="section" aria-label="Sequence engine" className="flex min-h-[26rem] flex-col gap-6 p-5 lg:min-h-0 lg:overflow-y-auto">
      <div className="flex flex-col gap-3">
        <Kicker>SEQUENCE ENGINE</Kicker>
        <h1 className="font-display text-4xl font-extrabold leading-[0.95] tracking-heading">
          SEQUENCE
          <br />
          <span className="text-primary">ENGINE</span>
        </h1>
        <p className="text-sm text-on-surface-variant">Select an algorithm to restructure your playlist.</p>
      </div>

      <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Algorithm">
        {ALGORITHMS.map(({ key, label, icon }) => {
          const active = algorithm === key;
          return (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onSelect(key)}
              className={cx(
                'flex flex-col items-start gap-3 rounded-lg border p-3.5 text-left transition-all duration-200',
                active
                  ? 'border-primary bg-surface-container-high shadow-emerald-subtle'
                  : 'border-outline-variant bg-surface-container-low hover:border-outline hover:bg-surface-container-high',
              )}
            >
              <Icon name={icon} filled={active} className="text-2xl" />
              <span className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: algorithmHue(key) }} aria-hidden="true" />
                <span className={active ? 'text-primary' : 'text-on-surface'}>{label}</span>
              </span>
            </button>
          );
        })}
      </div>

      <Button size="lg" icon="auto_fix_high" loading={generating} onClick={onGenerate} className="mt-auto w-full">
        Generate Sequence
      </Button>
    </Card>
  );
}
