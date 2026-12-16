import { NavLink } from '../../lib/router.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useShop } from '../../context/ShopContext.jsx';
import { APP, ROLE_LABELS, SETTINGS } from '../../config/app.js';
import { NAV_BY_ROLE } from '../../config/navigation.js';
import Icon from '../ui/Icon.jsx';
import Avatar from '../ui/Avatar.jsx';
import Logo from '../ui/Logo.jsx';

export default function Sidebar({ open = false, onNavigate }) {
  const { user, isAdmin, logout } = useAuth();
  const { shops, activeShopId, setActiveShopId, activeShop, items } = useShop();

  const navItems = NAV_BY_ROLE[user.role] ?? [];
  const lowStockCount = items.filter(
    (i) => i.qty <= SETTINGS.lowStockThreshold,
  ).length;

  const badgeFor = (item) =>
    item.to.endsWith('/inventory') && lowStockCount > 0 ? lowStockCount : null;

  return (
    <aside className={`sidebar ${open ? 'is-open' : ''}`}>
      <div className="brand">
        <Logo />
        <div>
          <div className="brand__name">{APP.name}</div>
          <div className="brand__tag">{APP.tagline}</div>
        </div>
      </div>

      {isAdmin ? (
        <div className="shop-switcher">
          <div className="shop-switcher__label">Active shop</div>
          <select
            className="shop-switcher__select"
            value={activeShopId ?? ''}
            onChange={(e) => setActiveShopId(e.target.value)}
          >
            {shops.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <div className="shop-switcher">
          <div className="shop-switcher__label">Your shop</div>
          <div
            className="row gap-2"
            style={{ marginTop: 'var(--space-2)', color: 'var(--shell-ink)' }}
          >
            <Icon name="store" size={16} />
            <span style={{ fontSize: 'var(--text-sm)' }}>
              {activeShop?.name ?? '—'}
            </span>
          </div>
        </div>
      )}

      <nav className="nav">
        {navItems.map((item) => {
          const badge = badgeFor(item);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                `nav__item ${isActive ? 'is-active' : ''}`
              }
            >
              <Icon name={item.icon} size={18} />
              <span>{item.label}</span>
              {badge ? <span className="nav__badge">{badge}</span> : null}
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar__user">
        <Avatar user={user} size="sm" />
        <div>
          <div className="sidebar__user-name">{user.name}</div>
          <div className="sidebar__user-role">{ROLE_LABELS[user.role]}</div>
        </div>
        <button
          type="button"
          className="icon-btn icon-btn--sm"
          onClick={logout}
          title="Sign out"
          aria-label="Sign out"
        >
          <Icon name="logout" size={17} />
        </button>
      </div>
    </aside>
  );
}
