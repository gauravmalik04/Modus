import Icon from '../../components/ui/Icon.jsx';
import ProgressBar from '../../components/ui/ProgressBar.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { Chip } from '../../components/ui/Chip.jsx';
import { cx } from '../../lib/cx.js';
import { formatDuration } from '../../lib/format.js';
import { MOOD_COLORS, getSongTopMood } from '../../lib/moods.js';

const COLUMNS = 'grid-cols-[2.5rem_1fr_4rem] sm:grid-cols-[2.5rem_1fr_9rem_4rem]';

/** Stable id for matching a song to the player's current track. */
export const songKey = (song) => song._id || song.id;

function TrackRow({ song, index, playing, onPlay }) {
  const mood = getSongTopMood(song);
  const hue = (MOOD_COLORS[mood.key] || MOOD_COLORS.feel_good).hue;

  return (
    <button
      type="button"
      onClick={onPlay}
      aria-label={`Play ${song.name || 'track'} by ${song.artist || 'unknown artist'}`}
      aria-current={playing ? 'true' : undefined}
      className={cx(
        'group grid w-full items-center gap-4 rounded-lg border px-4 py-3 text-left transition-colors',
        COLUMNS,
        playing
          ? 'border-primary/40 bg-surface-container-high'
          : 'border-transparent hover:border-outline-variant hover:bg-surface-container',
      )}
    >
      <span className="flex h-6 items-center font-mono text-sm text-secondary">
        {playing ? (
          <Icon name="equalizer" filled className="animate-pulse text-xl text-primary" />
        ) : (
          <>
            <span className="group-hover:hidden group-focus-visible:hidden">{String(index + 1).padStart(2, '0')}</span>
            <Icon name="play_arrow" filled className="hidden text-xl text-primary group-hover:block group-focus-visible:block" />
          </>
        )}
      </span>

      <span className="flex min-w-0 flex-col">
        <span className={cx('truncate font-display text-base font-semibold tracking-heading', playing ? 'text-primary' : 'text-on-surface')}>
          {song.name || 'Untitled Track'}
        </span>
        <span className="truncate text-sm text-on-surface-variant">{song.artist || 'Unknown Artist'}</span>
      </span>

      <span className="hidden items-center justify-end gap-2.5 sm:flex">
        <ProgressBar value={mood.score / 100} label={`Mood score ${mood.score}`} color={hue} className="w-16 rounded-full" />
        <span className="w-6 text-right font-mono text-xs font-bold text-on-surface">{mood.score}</span>
      </span>

      <span className="text-right font-mono text-xs text-on-surface-variant">{formatDuration(song.duration_ms)}</span>
    </button>
  );
}

/** "Playlist Nodes": the track list. Clicking a row plays the playlist from that track. */
export default function TrackTable({ songs, playingId, onPlayTrack }) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between border-b border-outline-variant pb-4">
        <h2 className="font-display text-2xl font-bold tracking-heading">Playlist Nodes</h2>
        <Chip>{songs.length} tracks</Chip>
      </div>

      {songs.length === 0 ? (
        <EmptyState icon="music_off" title="No tracks found in this playlist" />
      ) : (
        <div>
          <div className={cx('grid gap-4 px-4 pb-2 font-mono text-[11px] uppercase tracking-wider text-secondary', COLUMNS)}>
            <span>#</span>
            <span>Track / Artist</span>
            <span className="hidden text-right sm:block">Mood score</span>
            <span className="text-right">Time</span>
          </div>
          <div className="flex flex-col gap-1">
            {songs.map((song, index) => (
              <TrackRow
                key={songKey(song) || index}
                song={song}
                index={index}
                playing={playingId != null && songKey(song) === playingId}
                onPlay={() => onPlayTrack(index)}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
