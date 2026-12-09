import { Outlet } from 'react-router-dom';
import AppNavbar from './AppNavbar.jsx';
import AppFooter from './AppFooter.jsx';

/**
 * Chrome for signed-in pages that use the standard shell (library, playlist
 * view): navbar, content, footer.
 *
 * The wrapper is the flex column, so the sticky navbar's containing block spans
 * the whole page. `overflow-x-clip` (unlike `hidden`) keeps the navbar sticky.
 */
export default function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-background font-body text-on-surface">
      <AppNavbar />
      <main className="flex-grow">
        <Outlet />
      </main>
      <AppFooter />
    </div>
  );
}
