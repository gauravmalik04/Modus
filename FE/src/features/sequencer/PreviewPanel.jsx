import { Fragment, useState } from 'react';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import { Chip, MoodChip } from '../../components/ui/Chip.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import Kicker from '../../components/ui/Kicker.jsx';
import ProgressBar from '../../components/ui/ProgressBar.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { cx } from '../../lib/cx.js';
import { formatDuration } from '../../lib/format.js';
import { PRESET_THRESHOLDS } from '../../lib/sequencer/thresholds.js';
import { algorithmHue, minutesAndSeconds, percent, prettyAlgorithm } from './algorithms.js';

function DetailRow({ label, children }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-outline-variant py-2 last:border-b-0">
      <span className="font-mono text-[11px] uppercase tracking-wider text-secondary">{label}</span>
      <span className="truncate text-right font-mono text-xs text-on-surface">{children}</span>
    </div>
  );
}

function FeatureBar({ label, value }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between font-mono text-[11px] uppercase tracking-wider">
        <span className="text-secondary">{label}</span>
        <span className="text-on-surface">{percent(value) ?? 'N/A'}</span>
      </div>
      <ProgressBar value={typeof value === 'number' ? value : 0} label={label} className="rounded-full" />
    </div>
  );
}

function SongDetail({ song }) {
  const { bpm, energy, danceability, happiness, key } = song.features ?? {};
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Kicker pulse={false}>SELECTED SONG</Kicker>
        <div>
          <h3 className="font-display text-2xl font-bold tracking-heading">{song.name || 'Unknown Song'}</h3>
          <p className="text-on-surface-variant">{song.artist || 'Unknown Artist'}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Chip variant="accent">{typeof bpm === 'number' ? `${bpm.toFixed(2)} BPM` : 'BPM N/A'}</Chip>
          <Chip>{formatDuration(song.duration_ms)}</Chip>
          <Chip>{song.genre || 'UNKNOWN'}</Chip>
          <Chip>{key || 'N/A'}</Chip>
        </div>
      </div>

      <div>
        <DetailRow label="Album">{song.album || 'Unknown Album'}</DetailRow>
        <DetailRow label="Released">{song.release_date || 'Unknown'}</DetailRow>
      </div>

      <div className="flex flex-col gap-4">
        <FeatureBar label="Energy" value={energy} />
        <FeatureBar label="Danceability" value={danceability} />
        <FeatureBar label="Happiness" value={happiness} />
      </div>
    </div>
  );
}

function InlineDetail({ song }) {
  const { energy, danceability, happiness } = song.features ?? {};
  return (
    <div className="mx-1 mb-1 rounded-lg border border-outline-variant bg-surface-container-low px-4 py-1">
      <DetailRow label="Album">{song.album || '—'}</DetailRow>
      <DetailRow label="Released">{song.release_date || '—'}</DetailRow>
      <DetailRow label="Duration">{formatDuration(song.duration_ms)}</DetailRow>
      <DetailRow label="Genre">{song.genre || '—'}</DetailRow>
      <DetailRow label="Energy">{percent(energy) ?? '—'}</DetailRow>
      <DetailRow label="Danceability">{percent(danceability) ?? '—'}</DetailRow>
      <DetailRow label="Happiness">{percent(happiness) ?? '—'}</DetailRow>
    </div>
  );
}

function SequenceResult({ sequence, algorithm, onExport, savedFlash }) {
  const [expanded, setExpanded] = useState(null);
  const hue = algorithmHue(algorithm);
  const threshold = Math.round((PRESET_THRESHOLDS[algorithm] ?? 0) * 100);
  const seed = sequence[0];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 rounded-lg border border-outline-variant bg-surface-container-low p-4">
        <div className="flex items-center justify-between gap-3">
          <MoodChip mood={algorithm}>{prettyAlgorithm(algorithm)}</MoodChip>
          <Button
            size="sm"
            variant={savedFlash ? 'primary' : 'secondary'}
            icon={savedFlash ? 'check' : 'playlist_add'}
            onClick={onExport}
          >
            {savedFlash ? 'Saved to Library!' : 'Export to Library'}
          </Button>
        </div>
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-secondary">Seed track</p>
          <h3 className="font-display text-xl font-bold tracking-heading">{seed.name || '—'}</h3>
          <p className="text-sm text-on-surface-variant">{seed.artist || '—'}</p>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-[11px] uppercase tracking-wider text-on-surface-variant">
          <span>
            <strong className="text-on-surface">{sequence.length}</strong> tracks
          </span>
          <span>{minutesAndSeconds(sequence)}</span>
          <span>Min score {threshold}%</span>
        </div>
      </div>

      <ol className="flex flex-col gap-1">
        {sequence.map((song, index) => {
          const bpm = song.features?.bpm;
          const score = Number(song.presets?.[algorithm]) || 0;
          const mode = song.features?.mode ? song.features.mode.slice(0, 3).toUpperCase() : '';
          const open = expanded === index;
          return (
            <Fragment key={song._id || song.id || index}>
              <li>
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setExpanded(open ? null : index)}
                  className={cx(
                    'grid w-full grid-cols-[2rem_1fr_auto] items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors',
                    open ? 'border-primary/50 bg-surface-container-high' : 'border-transparent hover:border-outline-variant hover:bg-surface-container-high',
                  )}
                >
                  <span className="font-mono text-xs text-secondary">{String(index + 1).padStart(2, '0')}</span>
                  <span className="flex min-w-0 flex-col gap-1.5">
                    <span className="truncate text-sm font-semibold text-on-surface">{song.name || 'Unknown'}</span>
                    <span className="truncate text-xs text-on-surface-variant">{song.artist || 'Unknown'}</span>
                    <ProgressBar value={score} label={`${prettyAlgorithm(algorithm)} score`} color={hue} className="rounded-full" />
                  </span>
                  <span className="flex flex-col items-end gap-0.5 font-mono text-[11px]">
                    <span className="text-on-surface-variant">{typeof bpm === 'number' ? bpm.toFixed(1) : '—'} BPM</span>
                    <span className="text-secondary">
                      {song.features?.key || '—'} {mode}
                    </span>
                    <span className="font-bold" style={{ color: hue }}>
                      {Math.round(score * 100)}%
                    </span>
                  </span>
                </button>
              </li>
              {open && <InlineDetail song={song} />}
            </Fragment>
          );
        })}
      </ol>
    </div>
  );
}

/**
 * Right panel. `view` is 'idle' | 'song' | 'loading' | 'sequence'.
 * Header text changes with the view, as in the legacy page.
 */
export default function PreviewPanel({ view, song, sequence, sequenceId, algorithm, sourceName, onExport, savedFlash }) {
  const [title, subtitle] = {
    idle: ['Preview: Mood Flow', 'ALGORITHM APPLIED'],
    loading: ['Preview: Mood Flow', 'ALGORITHM APPLIED'],
    song: ['Preview: Song Detail', 'SELECTED TRACK'],
    sequence: [`Preview: ${prettyAlgorithm(algorithm)}`, 'GENERATED SEQUENCE'],
  }[view];

  let body;
  if (view === 'loading') {
    body = (
      <div className="flex items-center justify-center gap-3 p-12 font-mono text-xs uppercase tracking-wider text-on-surface-variant" aria-live="polite">
        <Spinner /> Sequencing…
      </div>
    );
  } else if (view === 'song' && song) {
    body = <SongDetail song={song} />;
  } else if (view === 'sequence' && sequence.length === 0) {
    body = (
      <EmptyState icon="music_off" title="No songs qualify">
        Threshold for {prettyAlgorithm(algorithm)}: {Math.round((PRESET_THRESHOLDS[algorithm] ?? 0) * 100)}%
      </EmptyState>
    );
  } else if (view === 'sequence') {
    // Remount per result so the expanded row resets when a new sequence arrives.
    body = <SequenceResult key={sequenceId} sequence={sequence} algorithm={algorithm} onExport={onExport} savedFlash={savedFlash} />;
  } else {
    body = (
      <div className="flex flex-col items-center gap-2 p-10 text-center text-sm text-on-surface-variant">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-on-surface">Source: {sourceName}</p>
        <p>Select an algorithm and click &quot;Generate Sequence&quot; to sequence these tracks.</p>
      </div>
    );
  }

  return (
    <Card as="section" aria-label="Preview" className="flex min-h-[26rem] flex-col lg:min-h-0">
      <div className="border-b border-outline-variant p-4">
        <h2 className="font-display text-xl font-bold tracking-heading">{title}</h2>
        <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-primary">{subtitle}</p>
      </div>
      <div className="flex-1 overflow-y-auto p-4">{body}</div>
    </Card>
  );
}
