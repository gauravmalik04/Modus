import { Navigate } from 'react-router-dom';
import AppFooter from '../components/layout/AppFooter.jsx';
import AppNavbar from '../components/layout/AppNavbar.jsx';
import NowPlayingPanel from '../features/player/NowPlayingPanel.jsx';
import QueuePanel from '../features/player/QueuePanel.jsx';
import TrackDetails from '../features/player/TrackDetails.jsx';
import { usePlayer } from '../context/PlayerContext.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';

function PlayerView({ player, controls }) {
  useDocumentTitle('MODUS - Now Playing');
  const playlistId = player.playlist.id || player.playlist._id;

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-background font-body text-on-surface">
      <AppNavbar brandTo={playlistId ? `/playlists/${encodeURIComponent(playlistId)}` : '/library'} brandTitle="Back to Playlist" />
      <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-start gap-6 px-4 py-8 md:px-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="flex min-w-0 flex-col gap-6">
          <NowPlayingPanel player={player} controls={controls} />
          <TrackDetails song={player.songs[player.index]} />
        </div>
        <QueuePanel songs={player.songs} currentIndex={player.index} onSelect={controls.select} />
      </main>
      <AppFooter />
    </div>
  );
}

/** /player. With no queue (direct visit, expired session) it goes back to the library. */
export default function PlayerPage() {
  const { queue, controls } = usePlayer();
  if (!queue) return <Navigate to="/library" replace />;
  return <PlayerView player={queue} controls={controls} />;
}
