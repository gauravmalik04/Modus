import { createBrowserRouter, Navigate } from 'react-router-dom';
import App from './App.jsx';
import AppLayout from './components/layout/AppLayout.jsx';
import GuestRoute from './components/layout/GuestRoute.jsx';
import ProtectedRoute from './components/layout/ProtectedRoute.jsx';
import AuthPage from './pages/AuthPage.jsx';
import LandingPage from './pages/LandingPage.jsx';
import LibraryPage from './pages/LibraryPage.jsx';
import PlaylistViewPage from './pages/PlaylistViewPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import PlayerPage from './pages/PlayerPage.jsx';
import SequencerPage from './pages/SequencerPage.jsx';
import ThemePreview from './pages/ThemePreview.jsx';

/** Route table: see the migration plan, section 4. */
const router = createBrowserRouter([
  {
    element: <App />,
    children: [
      { path: '/', element: <LandingPage /> },

      // Guest-only: signed-in users are sent to the library
      {
        element: <GuestRoute />,
        children: [
          { path: '/login', element: <AuthPage mode="login" /> },
          { path: '/signup', element: <AuthPage mode="signup" /> },
          { path: '/forgot', element: <AuthPage mode="forgot" /> },
        ],
      },

      // Signed-in only
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <AppLayout />,
            children: [
              { path: '/library', element: <LibraryPage /> },
              { path: '/playlists/:id', element: <PlaylistViewPage /> },
            ],
          },
          { path: '/sequencer', element: <SequencerPage /> },
          { path: '/player', element: <PlayerPage /> },
        ],
      },

      // Old multi-page URLs keep working
      { path: '/index.html', element: <Navigate to="/" replace /> },
      { path: '/landing.html', element: <Navigate to="/" replace /> },
      { path: '/login.html', element: <Navigate to="/login" replace /> },
      { path: '/library.html', element: <Navigate to="/library" replace /> },
      { path: '/resequence.html', element: <Navigate to="/sequencer" replace /> },
      { path: '/player.html', element: <Navigate to="/player" replace /> },

      // Dev-only style guide for the theme tokens
      ...(import.meta.env.DEV ? [{ path: '/__theme', element: <ThemePreview /> }] : []),

      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

export default router;
