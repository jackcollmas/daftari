import { useLocation } from '../../lib/router.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useShop } from '../../context/ShopContext.jsx';
import { NAV_BY_ROLE } from '../../config/navigation.js';
import { formatDate } from '../../lib/format.js';
import Icon from '../ui/Icon.jsx';

function currentSection(pathname, role) {
  const items = NAV_BY_ROLE[role] ?? [];
  // Exact match first (e.g. the overview route).
  const exact = items.find((i) => i.to === pathname);
  if (exact) return exact;
  // Then the longest prefix match (e.g. /admin/inventory).
  return (
    [...items]
      .filter((i) => i.to !== '/' && pathname.startsWith(i.to))
      .sort((a, b) => b.to.length - a.to.length)[0] ?? null
  );
}

export default function Topbar({ onMenu }) {
  const { user, logout } = useAuth();
  const { activeShop } = useShop();
  const { pathname } = useLocation();
  const section = currentSection(pathname, user.role);
  const today = formatDate(Date.now(), {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <header className="topbar">
      <button
        type="button"
        className="icon-btn topbar__menu"
        onClick={onMenu}
        aria-label="Open menu"
      >
        <Icon name="menu" size={20} />
      </button>

      <div>
        <div className="topbar__title">{section?.label ?? 'Dashboard'}</div>
        <div className="topbar__sub">
          {activeShop?.name} · {today}
        </div>
      </div>

      <div className="topbar__actions">
        <button
          type="button"
          className="icon-btn"
          onClick={logout}
          title="Sign out"
          aria-label="Sign out"
        >
          <Icon name="logout" size={18} />
        </button>
      </div>
    </header>
  );
}
