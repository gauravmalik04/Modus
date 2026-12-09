import Card from '../../components/ui/Card.jsx';
import { Chip } from '../../components/ui/Chip.jsx';
import ProgressBar from '../../components/ui/ProgressBar.jsx';
import { formatDuration } from '../../lib/format.js';
import { featureBars, formatBpm, formatKey, formatLoudness, formatReleased, moodScores } from '../../lib/songDetails.js';

const MISSING = '—';

function SectionTitle({ children }) {
  return <h3 className="font-mono text-[11px] uppercase tracking-widest text-secondary">{children}</h3>;
}

/** One headline figure (BPM, key...). */
function Tile({ label, value }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2.5">
      <span className="font-mono text-[11px] uppercase tracking-wider text-secondary">{label}</span>
      <span className="truncate font-mono text-sm font-semibold uppercase text-on-surface">{value ?? MISSING}</span>
    </div>
  );
}

function FactRow({ label, children }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-outline-variant py-2 last:border-b-0">
      <dt className="font-mono text-[11px] uppercase tracking-wider text-secondary">{label}</dt>
      <dd className="truncate text-right text-sm text-on-surface">{children ?? MISSING}</dd>
    </div>
  );
}

function Bar({ label, value, color }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between font-mono text-[11px] uppercase tracking-wider">
        <span className="text-on-surface-variant">{label}</span>
        <span className="font-semibold text-on-surface">{Math.round(value * 100)}%</span>
      </div>
      <ProgressBar value={value} label={label} color={color} className="h-1.5 rounded-full" />
    </div>
  );
}

/** Everything the catalog knows about the current track, under the now-playing card. */
export default function TrackDetails({ song }) {
  const f = song.features ?? {};
  const bars = featureBars(song);
  const moods = moodScores(song);

  return (
    <Card as="section" aria-label="Track details" className="flex flex-col gap-6 p-6 md:p-8">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-xl font-bold tracking-heading">Track Details</h2>
        {f.timbre && <Chip variant="accent">{f.timbre} timbre</Chip>}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Tile label="BPM" value={formatBpm(f.bpm)} />
        <Tile label="Key" value={formatKey(f.key, f.mode)} />
        <Tile label="Loudness" value={formatLoudness(f.loudness)} />
        <Tile label="Length" value={song.duration_ms ? formatDuration(song.duration_ms) : null} />
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <SectionTitle>About</SectionTitle>
          <dl>
            <FactRow label="Artist">{song.artist}</FactRow>
            <FactRow label="Album">{song.album}</FactRow>
            <FactRow label="Released">{formatReleased(song.release_date)}</FactRow>
            <FactRow label="Genre">{song.genre}</FactRow>
            {song.isrc && <FactRow label="ISRC">{song.isrc}</FactRow>}
          </dl>
        </div>

        <div className="flex flex-col gap-3">
          <SectionTitle>Sound profile</SectionTitle>
          {bars.length === 0 ? (
            <p className="text-sm text-on-surface-variant">No audio features available for this track.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {bars.map((b) => (
                <Bar key={b.key} label={b.label} value={b.value} />
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-outline-variant pt-6">
        <SectionTitle>Mood scores</SectionTitle>
        <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
          {moods.map((m) => (
            <Bar key={m.key} label={m.label} value={m.value} color={m.hue} />
          ))}
        </div>
      </div>
    </Card>
  );
}
