import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import CoverImage from '../../components/ui/CoverImage.jsx';
import { Chip, MoodChip } from '../../components/ui/Chip.jsx';
import Kicker from '../../components/ui/Kicker.jsx';
import ScoreBadge from '../../components/ui/ScoreBadge.jsx';
import { formatTotalDuration } from '../../lib/format.js';

function Meta({ label, children }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="font-mono text-[11px] uppercase tracking-wider text-secondary">{label}</span>
      <span className="font-mono text-sm font-medium text-on-surface">{children}</span>
    </div>
  );
}

/** Artwork, title block, actions and meta row at the top of a playlist page. */
export default function PlaylistHero({ playlist, trackCount, onPlay, onResequence, onDelete }) {
  const topMood = playlist.topMood || { name: 'Mix', score: 0 };
  const tags = [...new Set(Array.isArray(playlist.tags) ? playlist.tags : [])];

  return (
    <section className="grid grid-cols-1 gap-8 md:grid-cols-12 md:gap-10">
      <Card className="group relative aspect-square w-full p-2.5 md:col-span-5 lg:col-span-4">
        <div className="relative h-full w-full overflow-hidden rounded-md border border-outline-variant bg-background">
          <CoverImage
            src={playlist.coverImage}
            alt="Playlist artwork"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />
        </div>
        <ScoreBadge score={topMood.score || 0} className="absolute right-5 top-5" />
      </Card>

      <div className="flex flex-col justify-center gap-6 md:col-span-7 lg:col-span-8">
        <div className="flex flex-col gap-4">
          <Kicker>CURATED PLAYLIST // {topMood.name}</Kicker>
          <h1 className="break-words font-display text-4xl font-extrabold uppercase leading-[0.95] tracking-heading sm:text-6xl">
            {playlist.name || 'Untitled Playlist'}
          </h1>
          {playlist.description && <p className="max-w-2xl text-lg text-on-surface-variant">{playlist.description}</p>}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <MoodChip key={tag} mood={tag}>
                  {tag}
                </MoodChip>
              ))}
              <Chip variant="accent">
                {topMood.name} {topMood.score || 0}
              </Chip>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <Button size="lg" icon="play_arrow" onClick={onPlay} disabled={trackCount === 0}>
            Play Playlist
          </Button>
          <Button size="lg" variant="secondary" icon="shuffle" onClick={onResequence}>
            Re-Sequence
          </Button>
          {!playlist.isDefault && (
            <Button size="lg" variant="danger" icon="delete" onClick={onDelete}>
              Delete
            </Button>
          )}
        </div>

        <div className="flex gap-10 border-t border-outline-variant pt-5">
          <Meta label="Duration">{formatTotalDuration(playlist.totalDurationMs)}</Meta>
          <Meta label="Tracks">{trackCount}</Meta>
          <Meta label="Engine">{playlist.algorithm ? playlist.algorithm.toUpperCase() : 'v2.4.1'}</Meta>
        </div>
      </div>
    </section>
  );
}
