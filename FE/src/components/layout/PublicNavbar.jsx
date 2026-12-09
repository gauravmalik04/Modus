import { Link } from 'react-router-dom';
import Button from '../ui/Button.jsx';
import Brand from './Brand.jsx';

/** Sticky top bar for the public landing page. */
export default function PublicNavbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-outline-variant bg-surface/90 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
        <Brand to="/" />
        <Button as={Link} to="/login" iconRight="arrow_forward">
          Get Started
        </Button>
      </div>
    </header>
  );
}
