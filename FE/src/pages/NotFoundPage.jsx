import { Link } from 'react-router-dom';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import Kicker from '../components/ui/Kicker.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';

/** Catch-all route. */
export default function NotFoundPage() {
  useDocumentTitle('Modus - Page not found');
  const { isAuthenticated } = useAuth();

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 font-body text-on-surface">
      <Card className="flex w-full max-w-lg flex-col items-start gap-5 p-8">
        <Kicker>ERROR // 404</Kicker>
        <h1 className="font-display text-5xl font-extrabold leading-[0.95] tracking-heading sm:text-6xl">
          OFF THE <span className="text-primary">GRID</span>
        </h1>
        <p className="text-on-surface-variant">That page doesn&apos;t exist, or it moved.</p>
        <Button as={Link} to={isAuthenticated ? '/library' : '/'} icon="arrow_back">
          {isAuthenticated ? 'Back to Library' : 'Back Home'}
        </Button>
      </Card>
    </main>
  );
}
