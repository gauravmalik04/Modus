import { useEffect, useRef } from 'react';
import Card from '../../components/ui/Card.jsx';
import { Chip } from '../../components/ui/Chip.jsx';
import Icon from '../../components/ui/Icon.jsx';
import { cx } from '../../lib/cx.js';
import { formatClock } from '../../lib/format.js';
import { MOOD_COLORS, getSongTopMood } from '../../lib/moods.js';

function QueueItem({ song, index, current, onSelect }) {
  const mood = getSongTopMood(song);
  const hue = (MOOD_COLORS[mood.key] || MOOD_COLORS.mix).hue;
  const ref = useRef(null);

  // Keep the playing track visible as the queue advances.
  useEffect(() => {
    if (current) ref.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [current]);

  return (
    <li>
      <button
        ref={ref}
        type="button"
        aria-current={current ? 'true' : undefined}
        onClick={() => !current && onSelect(index)}
        className={cx(
          'grid w-full grid-cols-[2rem_1fr_auto] items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors',
          current ? 'border-primary/50 bg-surface-container-high' : 'border-transparent hover:border-outline-variant hover:bg-surface-container-high',
        )}
      >
        <span className="flex items-center font-mono text-xs text-secondary">
          {current ? <Icon name="equalizer" filled className="animate-pulse text-xl text-primary" /> : String(index + 1).padStart(2, '0')}
        </span>
        <span className="flex min-w-0 flex-col">
          <span className={cx('truncate text-sm font-semibold', current ? 'text-primary' : 'text-on-surface')}>{song.name || 'Untitled'}</span>
          <span className="truncate text-xs text-on-surface-variant">{song.artist || 'Unknown Artist'}</span>
        </span>
        <span className="flex flex-col items-end gap-1 font-mono text-[11px]">
          <span className="font-bold" style={{ color: hue }}>
            MS {mood.score}
          </span>
          <span className="text-secondary">{formatClock(Math.floor((Number(song.duration_ms) || 0) / 1000))}</span>
        </span>
      </button>
    </li>
  );
}

/** The playlist's tracks. Clicking one jumps to it. */
export default function QueuePanel({ songs, currentIndex, onSelect }) {
  return (
    <Card as="aside" aria-label="Queue" className="flex min-h-[20rem] flex-col lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)]">
      <div className="flex items-center justify-between border-b border-outline-variant p-4">
        <h2 className="font-display text-xl font-bold tracking-heading">Queue</h2>
        <Chip>{songs.length} tracks</Chip>
      </div>
      <ol className="flex flex-1 flex-col gap-1 overflow-y-auto p-2">
        {songs.map((song, index) => (
          <QueueItem key={song._id || song.id || index} song={song} index={index} current={index === currentIndex} onSelect={onSelect} />
        ))}
      </ol>
    </Card>
  );
}
