import { useLocation, useNavigate } from 'react-router-dom';
import { usePlayer } from '../../context/PlayerContext.jsx';
import { MOOD_COLORS, getSongTopMood } from '../../lib/moods.js';
import { durationOf } from '../../lib/playerReducer.js';
import Card from '../ui/Card.jsx';
import CoverImage from '../ui/CoverImage.jsx';
import IconButton from '../ui/IconButton.jsx';
import ProgressBar from '../ui/ProgressBar.jsx';

/**
 * Small player docked bottom-right on every page except /player. It reads the
 * same PlayerContext as the full player, so playback continues while the user
 * browses. Hovering (or focusing) the card reveals pause/play, next, expand and
 * close; close stops playback and discards the queue. Touch screens have no
 * hover, so the controls stay visible there.
 */
export default function MiniPlayer() {
  const { queue, controls } = usePlayer();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  if (!queue || pathname === '/player') return null;

  const song = queue.songs[queue.index];
  const hue = (MOOD_COLORS[getSongTopMood(song).key] || MOOD_COLORS.mix).hue;
  const duration = durationOf(queue);
  const expand = () => navigate('/player');

  return (
    <Card
      as="aside"
      aria-label="Mini player"
      className="animate-rise group fixed bottom-4 right-4 z-[900] w-[min(300px,calc(100vw-2rem))]"
    >
      <div className="relative aspect-video bg-background">
        <CoverImage src={queue.playlist.coverImage} onClick={expand} className="h-full w-full cursor-pointer object-cover" />

        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between bg-gradient-to-b from-black/70 via-black/30 to-black/70 p-2 opacity-0 transition-opacity duration-150 group-focus-within:pointer-events-auto group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:opacity-100 [@media(hover:none)]:pointer-events-auto [@media(hover:none)]:opacity-100">
          <div className="flex justify-between">
            <IconButton icon="open_in_full" variant="overlay" size="sm" label="Open player" onClick={expand} />
            <IconButton icon="close" variant="overlay" size="sm" label="Close player" onClick={controls.clear} />
          </div>
          <div className="flex items-center justify-center gap-3">
            <IconButton
              icon={queue.isPlaying ? 'pause' : 'play_arrow'}
              filled
              variant="primary"
              size="lg"
              label={queue.isPlaying ? 'Pause' : 'Play'}
              onClick={controls.togglePlay}
            />
            <IconButton icon="skip_next" filled variant="overlay" size="sm" label="Next track" onClick={controls.next} />
          </div>
        </div>
      </div>

      <button type="button" onClick={expand} className="flex w-full min-w-0 flex-col border-t border-outline-variant px-3 py-2 text-left">
        <span className="truncate font-display text-sm font-semibold tracking-heading text-on-surface">{song.name || 'Untitled'}</span>
        <span className="truncate font-mono text-[11px] uppercase tracking-wider text-on-surface-variant">{song.artist || 'Unknown Artist'}</span>
      </button>

      <ProgressBar value={duration > 0 ? queue.elapsed / duration : 0} label="Track progress" color={hue} />
    </Card>
  );
}
