import { Link } from 'react-router-dom';
import Card from '../../components/ui/Card.jsx';
import CoverImage from '../../components/ui/CoverImage.jsx';
import { Chip } from '../../components/ui/Chip.jsx';
import IconButton from '../../components/ui/IconButton.jsx';
import Menu from '../../components/ui/Menu.jsx';
import ScoreBadge from '../../components/ui/ScoreBadge.jsx';
import { formatDurationLabel } from '../../lib/format.js';
import { setLabel, trackCountOf } from '../../lib/library.js';
import { playlistMenuItems, visibleTags } from './PlaylistCard.jsx';

/** Compact list-view row for a playlist. Same stretched-link pattern as the grid card. */
export default function PlaylistRow({ playlist, index, to, onPlay, onDelete }) {
  const topMood = playlist.topMood || { name: 'Mix', score: 0 };
  const menuItems = playlistMenuItems(playlist, onDelete);
  const { shown } = visibleTags(playlist);

  return (
    <Card as="article" interactive className="relative flex items-center gap-4 p-3">
      <CoverImage
        src={playlist.coverImage}
        alt={`Cover art for ${playlist.name}`}
        className="h-14 w-14 shrink-0 rounded-md border border-outline-variant object-cover"
      />

      <div className="min-w-0 flex-1">
        <div className="font-mono text-[11px] uppercase tracking-wider text-on-surface-variant">
          <span className="font-semibold text-primary">{topMood.name}</span> {'//'} {setLabel(playlist, index)}
        </div>
        <h2 className="truncate font-display text-base font-bold tracking-heading transition-colors group-hover:text-primary">
          <Link
            to={to}
            className="rounded after:absolute after:inset-0 after:rounded-lg after:content-[''] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-primary"
          >
            {playlist.name}
          </Link>
        </h2>
      </div>

      <div className="hidden items-center gap-1.5 lg:flex">
        {shown.map((tag, i) => (
          <Chip key={tag} variant={i === 0 ? 'accent' : 'muted'}>
            {tag}
          </Chip>
        ))}
      </div>

      <div className="hidden whitespace-nowrap font-mono text-[11px] text-on-surface-variant sm:block">
        <span className="text-on-surface">{trackCountOf(playlist)}</span> tracks · {playlist.totalDurationLabel || formatDurationLabel(playlist.totalDurationMs)}
      </div>

      <ScoreBadge score={topMood.score || 0} className="hidden sm:inline-flex" />

      <div className="relative z-10 flex items-center gap-1">
        <IconButton icon="play_arrow" filled variant="primary" size="sm" label={`Play ${playlist.name}`} onClick={onPlay} />
        {menuItems.length > 0 && <Menu items={menuItems} label={`Actions for ${playlist.name}`} />}
      </div>
    </Card>
  );
}
