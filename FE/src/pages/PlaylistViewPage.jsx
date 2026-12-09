import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import PlaylistHero from '../features/playlist/PlaylistHero.jsx';
import TrackTable, { songKey } from '../features/playlist/TrackTable.jsx';
import { usePlayer, useLaunchPlayer } from '../context/PlayerContext.jsx';
import usePlaylist from '../hooks/usePlaylist.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';

const FRAME = 'mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-10 md:px-8';

function HeroSkeleton() {
  return (
    <div className={FRAME} aria-busy="true">
      <h1 className="sr-only">Loading playlist</h1>
      <div className="grid animate-pulse grid-cols-1 gap-8 md:grid-cols-12">
        <Card className="aspect-square md:col-span-5 lg:col-span-4" />
        <div className="flex flex-col justify-center gap-4 md:col-span-7 lg:col-span-8">
          <div className="h-3 w-48 rounded bg-surface-container-high" />
          <div className="h-12 w-3/4 rounded bg-surface-container-high" />
          <div className="h-4 w-1/2 rounded bg-surface-container-high" />
        </div>
      </div>
    </div>
  );
}

/** /playlists/:id. Renders inside AppLayout. */
export default function PlaylistViewPage() {
  useDocumentTitle('MODUS - Playlist Detail');
  const { id } = useParams();
  const navigate = useNavigate();
  const launchPlayer = useLaunchPlayer();
  const { queue } = usePlayer();
  const { playlist, songs, loading, error, remove } = usePlaylist(id);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  async function confirmDelete() {
    setDeleting(true);
    setDeleteError(null);
    try {
      await remove();
      navigate('/library', { replace: true });
    } catch (err) {
      setDeleteError(err.message || 'Failed to delete playlist.');
      setDeleting(false);
    }
  }

  if (loading) return <HeroSkeleton />;

  if (error || !playlist) {
    return (
      <div className={FRAME}>
        <EmptyState icon="error" tone="error" title="Unable to load playlist">
          <p>{error?.message}</p>
          <Button as={Link} to="/library" variant="secondary" icon="arrow_back" className="mt-4">
            Back to Library
          </Button>
        </EmptyState>
      </div>
    );
  }

  // Highlight the track that is playing if the player queue came from this playlist.
  const playlistId = playlist._id || playlist.id;
  const playing = queue && queue.playlist.id === playlistId ? queue.songs[queue.index] : null;

  return (
    <div className={FRAME}>
      <PlaylistHero
        playlist={playlist}
        trackCount={playlist.trackCount ?? songs.length}
        onPlay={() => launchPlayer(playlist, songs, 0)}
        onResequence={() => navigate(`/sequencer?id=${playlistId}`)}
        onDelete={() => setConfirmOpen(true)}
      />
      <TrackTable songs={songs} playingId={playing ? songKey(playing) : null} onPlayTrack={(index) => launchPlayer(playlist, songs, index)} />

      <ConfirmDialog
        open={confirmOpen}
        title="Delete playlist"
        message={`Are you sure you want to delete "${playlist.name}"?`}
        confirmLabel="Delete"
        busy={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onCancel={() => {
          setConfirmOpen(false);
          setDeleteError(null);
        }}
      />
    </div>
  );
}
