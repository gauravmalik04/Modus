import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { navItemsFor } from '../../lib/navigation.js';
import Button from '../ui/Button.jsx';
import Brand from './Brand.jsx';
import SegmentedNav from '../ui/SegmentedNav.jsx';

/**
 * Top bar for every signed-in page: brand on the left, the Library / Sequencer
 * switch centred, Sign Out on the right. The three zones are equal-width grid
 * columns, so the switch stays truly centred whatever the brand or button size.
 * `brandTo` lets a page point the logo somewhere other than the library (the
 * player links back to its playlist).
 *
 * Below the md breakpoint the switch moves to its own full-width row under the
 * bar, with big tap targets, so navigation stays one thumb-tap away on phones.
 */
export default function AppNavbar({ brandTo = '/library', brandTitle }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const items = navItemsFor(pathname);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-50 border-b border-outline-variant bg-surface/90 backdrop-blur-md">
      <div className="mx-auto grid h-[72px] max-w-7xl grid-cols-[1fr_auto] items-center gap-4 px-4 md:grid-cols-[1fr_auto_1fr] md:px-8">
        <div className="justify-self-start">
          <Brand to={brandTo} title={brandTitle} />
        </div>

        <SegmentedNav items={items} className="hidden md:flex" />

        <Button variant="ghost" iconRight="logout" onClick={handleLogout} className="justify-self-end">
          Sign Out
        </Button>
      </div>

      <div className="border-t border-outline-variant px-4 py-2 md:hidden">
        <SegmentedNav items={items} label="Primary (mobile)" fill />
      </div>
    </header>
  );
}
