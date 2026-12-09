import Brand from '../components/layout/Brand.jsx';
import Card from '../components/ui/Card.jsx';
import ForgotForm from '../features/auth/ForgotForm.jsx';
import LoginForm from '../features/auth/LoginForm.jsx';
import SignupForm from '../features/auth/SignupForm.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';

const VIEWS = { login: LoginForm, signup: SignupForm, forgot: ForgotForm };

/** Shell for /login, /signup and /forgot (the three views of the old login.html). */
export default function AuthPage({ mode = 'login' }) {
  useDocumentTitle('Modus - Authentication');
  const View = VIEWS[mode] ?? LoginForm;

  return (
    <div className="flex min-h-screen flex-col bg-background font-body text-on-surface">
      <header className="border-b border-outline-variant bg-surface/90">
        <div className="mx-auto flex h-20 max-w-7xl items-center px-6">
          <Brand to="/" title="Back to home" />
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md p-8">
          <View key={mode} />
        </Card>
      </main>
    </div>
  );
}
