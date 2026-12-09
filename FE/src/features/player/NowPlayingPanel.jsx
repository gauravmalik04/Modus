import { useNavigate } from 'react-router-dom';
import Card from '../../components/ui/Card.jsx';
import CoverImage from '../../components/ui/CoverImage.jsx';
import { Chip } from '../../components/ui/Chip.jsx';
import Icon from '../../components/ui/Icon.jsx';
import IconButton from '../../components/ui/IconButton.jsx';
import Kicker from '../../components/ui/Kicker.jsx';
import ScoreBadge from '../../components/ui/ScoreBadge.jsx';
import Slider from '../../components/ui/Slider.jsx';
import { formatClock } from '../../lib/format.js';
import { MOOD_COLORS, getSongTopMood } from '../../lib/moods.js';
import { durationOf } from '../../lib/playerReducer.js';
import { seekLabel, volumeIcon } from '../../lib/volume.js';

/** The current track: artwork, info, seek bar, transport controls and volume. */
export default function NowPlayingPanel({ player, controls }) {
  const { songs, index, elapsed, isPlaying, shuffle, repeat, volume, playlist } = player;
  const navigate = useNavigate();
  const song = songs[index];
  const mood = getSongTopMood(song);
  const hue = (MOOD_COLORS[mood.key] || MOOD_COLORS.mix).hue;
  const duration = durationOf(player);
  const genre = song.genre ? song.genre.toUpperCase() : (playlist.topMood?.name ?? 'Modus').toUpperCase();

  // Fold into the mini player: go back where the user came from (or to the playlist).
  const minimize = () => {
    if (window.history.state?.idx > 0) navigate(-1);
    else navigate(playlist.id ? `/playlists/${encodeURIComponent(playlist.id)}` : '/library');
  };

  return (
    <Card
      as="section"
      aria-label="Now playing"
      className="flex flex-col gap-8 p-6 transition-[background-image] duration-500 md:p-8"
      // A faint wash of the track's mood hue over the surface: data colour, not decoration.
      style={{ backgroundImage: `linear-gradient(140deg, color-mix(in srgb, ${hue} 14%, transparent), transparent 55%)` }}
    >
      <div className="flex items-center justify-between">
        <Kicker>NOW PLAYING</Kicker>
        <IconButton icon="picture_in_picture_alt" variant="solid" label="Minimize to mini player" onClick={minimize} />
      </div>

      <div className="flex flex-col items-center gap-8 lg:flex-row lg:items-center">
        <Card className="w-56 shrink-0 p-2.5 sm:w-64">
          <div className="aspect-square overflow-hidden rounded-md border border-outline-variant bg-background">
            <CoverImage src={playlist.coverImage} alt="Album artwork" className="h-full w-full object-cover" />
          </div>
        </Card>

        <div className="flex w-full min-w-0 flex-col gap-6">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <ScoreBadge score={mood.score} />
              <Chip>{genre}</Chip>
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-3xl font-extrabold uppercase leading-none tracking-heading md:text-4xl lg:text-5xl">{song.name || 'Untitled'}</h1>
              <h2 className="mt-2 font-mono text-sm uppercase tracking-wider text-on-surface-variant">{song.artist || 'Unknown Artist'}</h2>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <Slider
              label="Seek"
              value={duration > 0 ? elapsed / duration : 0}
              onChange={controls.seek}
              valueText={seekLabel(formatClock(elapsed), formatClock(duration))}
              step={duration > 0 ? 5 / duration : 0.05}
            />
            <div className="flex justify-between font-mono text-xs text-on-surface-variant">
              <span>{formatClock(elapsed)}</span>
              <span>{formatClock(duration)}</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <IconButton icon="shuffle" variant="solid" label="Shuffle" aria-pressed={shuffle} active={shuffle} onClick={controls.toggleShuffle} />
            <div className="flex items-center gap-3">
              <IconButton icon="skip_previous" filled variant="solid" size="lg" label="Previous track" onClick={controls.prev} />
              <IconButton icon={isPlaying ? 'pause' : 'play_arrow'} filled variant="primary" size="xl" label={isPlaying ? 'Pause' : 'Play'} onClick={controls.togglePlay} />
              <IconButton icon="skip_next" filled variant="solid" size="lg" label="Next track" onClick={controls.next} />
            </div>
            <IconButton
              icon={repeat === 'one' ? 'repeat_one' : 'repeat'}
              variant="solid"
              label={`Repeat: ${repeat}`}
              aria-pressed={repeat !== 'off'}
              active={repeat !== 'off'}
              onClick={controls.cycleRepeat}
            />
          </div>

          <div className="flex items-center gap-3">
            <Icon name={volumeIcon(volume)} className="text-xl text-on-surface-variant" />
            <Slider label="Volume" value={volume} onChange={controls.setVolume} valueText={`${Math.round(volume * 100)}%`} size="sm" className="max-w-xs flex-1" />
            <span className="w-10 font-mono text-xs text-on-surface-variant">{Math.round(volume * 100)}%</span>
          </div>
        </div>
      </div>
    </Card>
  );
}
