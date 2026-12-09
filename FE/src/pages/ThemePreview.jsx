import { useState } from 'react';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import { Chip, MoodChip } from '../components/ui/Chip.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Field from '../components/ui/Field.jsx';
import IconButton from '../components/ui/IconButton.jsx';
import Kicker from '../components/ui/Kicker.jsx';
import ProgressBar from '../components/ui/ProgressBar.jsx';
import ScoreBadge from '../components/ui/ScoreBadge.jsx';
import SegmentedNav from '../components/ui/SegmentedNav.jsx';
import Slider from '../components/ui/Slider.jsx';
import StatusBar, { Stat, StatDivider } from '../components/ui/StatusBar.jsx';

/**
 * Dev-only style guide at /__theme (registered only when import.meta.env.DEV).
 * Shows the tokens and every shared component so each migration phase can be
 * checked against them.
 */

const SURFACES = [
  'background',
  'surface-container-lowest',
  'surface-container-low',
  'surface',
  'surface-container',
  'surface-container-high',
  'surface-container-highest',
];
const LINES_AND_TEXT = ['outline-variant', 'outline', 'on-surface', 'on-surface-variant', 'secondary'];
const ACCENTS = ['primary', 'primary-container', 'on-primary', 'on-primary-container', 'tertiary', 'tertiary-container'];
const ERRORS = ['error', 'on-error', 'error-container', 'on-error-container'];
const MOODS = ['Romantic 82', 'Energetic', 'Thrill', 'Chill', 'Feel Good', 'Melancholic', 'Default'];

function Section({ title, children }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="font-mono text-xs uppercase tracking-widest text-on-surface-variant">{title}</h2>
      {children}
    </section>
  );
}

function Swatches({ title, names }) {
  return (
    <Section title={title}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {names.map((name) => (
          <div key={name} className="overflow-hidden rounded-lg border border-outline-variant bg-surface-container">
            <div className="h-14" style={{ backgroundColor: `var(--color-${name})` }} />
            <div className="break-all p-2 font-mono text-[11px] text-on-surface-variant">{name}</div>
          </div>
        ))}
      </div>
    </Section>
  );
}

export default function ThemePreview() {
  const [volume, setVolume] = useState(0.6);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [nav, setNav] = useState('/library');

  return (
    <main className="min-h-screen bg-background font-body text-on-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-6 py-12">
        <header className="flex flex-col gap-2">
          <Kicker>THEME // OBSIDIAN EMERALD</Kicker>
          <h1 className="font-display text-5xl font-extrabold leading-[0.95] tracking-heading">
            STYLE <span className="text-primary">GUIDE</span>
          </h1>
          <p className="max-w-xl text-on-surface-variant">
            Dev-only page. Colours come from <code className="font-mono text-primary">src/styles/theme.css</code>; every shared component in{' '}
            <code className="font-mono text-primary">src/components/ui</code> appears below.
          </p>
        </header>

        <Swatches title="Surfaces" names={SURFACES} />
        <Swatches title="Borders and text" names={LINES_AND_TEXT} />
        <Swatches title="Accent" names={ACCENTS} />
        <Swatches title="Errors (the only red)" names={ERRORS} />

        <Section title="Typography">
          <Card className="flex flex-col gap-3 p-6">
            <p className="font-display text-4xl font-extrabold tracking-heading">Geist Display 800, tight tracking</p>
            <p className="font-display text-xl font-bold tracking-heading">Geist headline 700 / ethereal horizon</p>
            <p className="text-base">Geist body 400 on surface-container. Readable at length, high contrast.</p>
            <p className="text-sm text-on-surface-variant">Secondary text 14px in on-surface-variant.</p>
            <p className="font-mono text-xs uppercase tracking-wider text-on-surface-variant">Geist Mono 12px label // 16 curated tracks</p>
            <p className="font-mono text-[11px] text-secondary">Geist Mono 11px muted, the smallest size used</p>
          </Card>
        </Section>

        <Section title="Buttons">
          <div className="flex flex-wrap items-center gap-3">
            <Button icon="add">Generate Mix</Button>
            <Button variant="secondary" icon="tune">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger" icon="delete">Delete</Button>
            <Button loading>Saving</Button>
            <Button disabled>Disabled</Button>
            <Button size="sm" variant="secondary" iconRight="logout">Sign out</Button>
            <Button size="lg">Large</Button>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <IconButton icon="play_arrow" filled variant="primary" label="Play" />
            <IconButton icon="favorite" variant="solid" label="Favorite" />
            <IconButton icon="more_vert" label="More" />
            <IconButton icon="grid_view" variant="solid" active label="Grid view" />
            <IconButton icon="close" variant="overlay" size="sm" label="Close" />
          </div>
        </Section>

        <Section title="Inputs">
          <div className="grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Email or username" placeholder="user@modus.io" hint="Press Tab to see the 2px focus ring" />
            <Field label="Password" password placeholder="••••••••" />
            <Field label="Username" defaultValue="ab" error="Username must be at least 3 characters." />
            <Field icon="search" mono placeholder="Search ambient soundscapes & mood sequences..." aria-label="Search" />
          </div>
        </Section>

        <Section title="Chips, badges, kicker, nav">
          <div className="flex flex-wrap items-center gap-2">
            <Chip variant="accent">Ambient</Chip>
            <Chip>Warm</Chip>
            {MOODS.map((m) => (
              <MoodChip key={m} mood={m} />
            ))}
            <ScoreBadge score={89} />
          </div>
          <Kicker>COLLECTION // CURATED SESSIONS</Kicker>
          <SegmentedNav
            className="w-fit"
            items={[
              { to: '/__theme', label: 'Sequencer', active: nav === '/sequencer' },
              { to: '/__theme#library', label: 'Library', active: nav === '/library' },
            ]}
          />
          <div className="flex gap-4 font-mono text-[11px] text-on-surface-variant">
            <button type="button" className="underline" onClick={() => setNav('/sequencer')}>make Sequencer active</button>
            <button type="button" className="underline" onClick={() => setNav('/library')}>make Library active</button>
          </div>
        </Section>

        <Section title="Card, empty states, status bar">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <Card interactive className="flex flex-col gap-3 p-4">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-primary">Downtempo ambient</div>
              <h3 className="font-display text-lg font-bold tracking-heading transition-colors group-hover:text-primary">Ethereal Horizon</h3>
              <div className="flex gap-1.5 border-t border-outline-variant pt-3">
                <Chip variant="accent">Ambient</Chip>
                <Chip>Warm</Chip>
              </div>
            </Card>
            <EmptyState icon="queue_music" title="Your library is empty">
              Create a starter playlist or open the sequencer.
            </EmptyState>
            <EmptyState icon="error" tone="error" title="Unable to load">
              The server could not be reached.
            </EmptyState>
          </div>
          <StatusBar>
            <div className="flex flex-wrap items-center gap-3">
              <Stat label="Playlists" value={14} live />
              <StatDivider />
              <Stat label="Tracks" value={320} />
              <StatDivider />
              <Stat label="Runtime" value="22h 40m" accent />
            </div>
          </StatusBar>
        </Section>

        <Section title="Slider, progress, dialog">
          <div className="max-w-md space-y-4">
            <div>
              <div className="mb-1 font-mono text-[11px] uppercase tracking-wider text-on-surface-variant">Volume {Math.round(volume * 100)}%</div>
              <Slider value={volume} onChange={setVolume} label="Volume" valueText={`${Math.round(volume * 100)}%`} />
            </div>
            <ProgressBar value={0.42} label="Track progress" />
            <ProgressBar value={0.7} label="Mood progress" color="#f472b6" />
            <Button variant="danger" icon="delete" onClick={() => setConfirmOpen(true)}>Open confirm dialog</Button>
          </div>
        </Section>

        <ConfirmDialog
          open={confirmOpen}
          title="Delete playlist"
          message={'Are you sure you want to delete "Ethereal Horizon"?'}
          confirmLabel="Delete"
          onConfirm={() => setConfirmOpen(false)}
          onCancel={() => setConfirmOpen(false)}
        />
      </div>
    </main>
  );
}
