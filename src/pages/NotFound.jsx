import { useAuth } from '../context/AuthContext.jsx';
import { APP, HOME_ROUTE_BY_ROLE, ROUTES } from '../config/app.js';
import { Link } from '../lib/router.jsx';
import Icon from '../components/ui/Icon.jsx';
import Logo from '../components/ui/Logo.jsx';

export default function NotFound() {
  const { isAuthenticated, user } = useAuth();
  const home = isAuthenticated && user ? HOME_ROUTE_BY_ROLE[user.role] : ROUTES.home;

  return (
    <div className="gate">
      <div style={{ textAlign: 'center', maxWidth: '44ch', padding: 'var(--space-6)' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            marginBottom: 'var(--space-5)',
          }}
        >
          <Logo size={52} />
        </div>
        <p className="eyebrow">Error 404</p>
        <h1 style={{ margin: 'var(--space-3) 0' }}>This page slipped off the ledger</h1>
        <p className="muted" style={{ marginBottom: 'var(--space-6)' }}>
          The page you were looking for is not part of {APP.name}. It may have been
          moved, or the link was mistyped.
        </p>
        <Link className="btn btn--primary" to={home}>
          <Icon name="arrow-right" size={16} />
          Back to safety
        </Link>
      </div>
    </div>
  );
}
