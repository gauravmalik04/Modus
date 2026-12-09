import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

/**
 * Login/signup/forgot pages: signed-in users skip ahead, back to the page
 * ProtectedRoute bounced them from, or the library.
 */
export default function GuestRoute() {
  const { isAuthenticated } = useAuth();
  const { state } = useLocation();

  if (isAuthenticated) {
    const from = state?.from;
    const target = from?.pathname ? `${from.pathname}${from.search ?? ''}` : '/library';
    return <Navigate to={target} replace />;
  }
  return <Outlet />;
}
