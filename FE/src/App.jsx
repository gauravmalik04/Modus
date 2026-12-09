import { Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import MiniPlayer from './components/player/MiniPlayer.jsx';
import { PlayerProvider } from './context/PlayerContext.jsx';

function Providers() {
  const { isAuthenticated } = useAuth();
  // Keyed on sign-in state: signing out (or a 401) discards the queue, and the next
  // user can't inherit the previous user's player.
  return (
    <PlayerProvider key={String(isAuthenticated)}>
      <Outlet />
      <MiniPlayer />
    </PlayerProvider>
  );
}

/** Root route element: app-wide providers around every page. */
export default function App() {
  return (
    <AuthProvider>
      <Providers />
    </AuthProvider>
  );
}
