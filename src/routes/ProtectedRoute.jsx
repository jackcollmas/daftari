import { Navigate, Outlet, useLocation } from '../lib/router.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { HOME_ROUTE_BY_ROLE, ROUTES } from '../config/app.js';
import Spinner from '../components/ui/Spinner.jsx';

/**
 * Route gate.
 * - Redirects anonymous visitors to the login screen.
 * - Sends a user to their own home when they hit a route for the other role.
 * Renders its children when nested, otherwise the matched child route.
 */
export default function ProtectedRoute({ role, children }) {
  const { status, isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return (
      <div className="gate">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.login} state={{ from: location.pathname }} replace />;
  }

  if (role && user.role !== role) {
    return <Navigate to={HOME_ROUTE_BY_ROLE[user.role]} replace />;
  }

  return children ?? <Outlet />;
}
