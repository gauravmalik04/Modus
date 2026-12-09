import { Link } from 'react-router-dom';
import Card from '../../components/ui/Card.jsx';
import CoverImage from '../../components/ui/CoverImage.jsx';
import { Chip } from '../../components/ui/Chip.jsx';
import Icon from '../../components/ui/Icon.jsx';
import IconButton from '../../components/ui/IconButton.jsx';
import Menu from '../../components/ui/Menu.jsx';
import ScoreBadge from '../../components/ui/ScoreBadge.jsx';
import { formatDurationLabel } from '../../lib/format.js';
import { setLabel, trackCountOf } from '../../lib/library.js';

const MAX_CHIPS = 3;

/** Tags to show on a card: the first few, plus how many were left out. */
export function visibleTags(playlist) {
  const tags = [...new Set(Array.isArray(playlist.tags) ? playlist.tags : [])];
  return { shown: tags.slice(0, MAX_CHIPS), extra: Math.max(0, tags.length - MAX_CHIPS) };
}

function Chips({ playlist }) {
  const { shown, extra } = visibleTags(playlist);
  return (
    <>
      {shown.map((tag, i) => (
        <Chip key={tag} variant={i === 0 ? 'accent' : 'muted'}>
          {tag}
        </Chip>
      ))}
      {extra > 0 && <Chip>+{extra}</Chip>}
    </>
  );
}

/** Actions available from the ⋮ menu. The default playlist cannot be deleted. */
export function playlistMenuItems(playlist, onDelete) {
  return playlist.isDefault ? [] : [{ label: 'Delete', icon: 'delete', danger: true, onSelect: onDelete }];
}

/**
 * Grid card (the mockup's "Hi-Fi card"). The title is a stretched link, so the
 * whole card opens the playlist with a real, keyboard-focusable link; the play
 * button and menu sit above it.
 */
export default function PlaylistCard({ playlist, index, to, onPlay, onDelete }) {
  const topMood = playlist.topMood || { name: 'Mix', score: 0 };
  const menuItems = playlistMenuItems(playlist, onDelete);

  return (
    <Card as="article" interactive className="relative flex flex-col">
      <div className="relative h-44 w-full overflow-hidden bg-background p-2.5">
        <div className="relative h-full w-full overflow-hidden rounded-md border border-outline-variant">
          <CoverImage
            src={playlist.coverImage}
            alt={`Cover art for ${playlist.name}`}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/40" />
        </div>

        <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded border border-outline-variant bg-background/90 px-2 py-0.5 font-mono text-[11px] text-on-surface backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
          {setLabel(playlist, index)}
        </div>
        <ScoreBadge score={topMood.score || 0} className="absolute right-4 top-4" />

        <IconButton
          icon="play_arrow"
          filled
          variant="primary"
          label={`Play ${playlist.name}`}
          onClick={onPlay}
          className="absolute bottom-4 right-4 z-10 translate-y-2 opacity-90 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100"
        />
      </div>

      <div className="flex flex-grow flex-col justify-between gap-3 p-4">
        <div className="flex flex-col gap-1.5">
          <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-primary">{topMood.name}</div>
          <h2 className="font-display text-lg font-bold leading-tight tracking-heading text-on-surface transition-colors group-hover:text-primary">
            <Link
              to={to}
              className="rounded after:absolute after:inset-0 after:rounded-lg after:content-[''] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-primary"
            >
              {playlist.name}
            </Link>
          </h2>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 font-mono text-[11px]">
            <span className="flex items-center gap-1 font-medium text-on-surface">
              <Icon name="grid_view" className="text-xs text-primary" /> {trackCountOf(playlist)} Tracks
            </span>
            <span className="flex items-center gap-1 text-on-surface-variant">
              <Icon name="timer" className="text-xs text-secondary" /> {playlist.totalDurationLabel || formatDurationLabel(playlist.totalDurationMs)} Runtime
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-outline-variant pt-3">
          <div className="flex flex-wrap gap-1.5">
            <Chips playlist={playlist} />
          </div>
          {menuItems.length > 0 && <Menu items={menuItems} label={`Actions for ${playlist.name}`} placement="top" className="z-10" />}
        </div>
      </div>
    </Card>
  );
}
