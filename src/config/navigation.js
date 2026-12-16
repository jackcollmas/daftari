import { ROLES, ROUTES } from './app.js';

/**
 * Sidebar navigation, per role.
 * `icon` refers to a key in components/ui/Icon.jsx — never an emoji.
 */
export const NAV_BY_ROLE = {
  [ROLES.ADMIN]: [
    { label: 'Overview', to: ROUTES.admin.overview, icon: 'grid', end: true },
    { label: 'Inventory', to: ROUTES.admin.inventory, icon: 'box' },
    { label: 'Sales', to: ROUTES.admin.sales, icon: 'receipt' },
    { label: 'Staff', to: ROUTES.admin.staff, icon: 'users' },
    { label: 'Settings', to: ROUTES.admin.settings, icon: 'settings' },
  ],
  [ROLES.SALES]: [
    { label: 'Today', to: ROUTES.sales.overview, icon: 'grid', end: true },
    { label: 'Sell', to: ROUTES.sales.sell, icon: 'cart' },
    { label: 'My sales', to: ROUTES.sales.history, icon: 'receipt' },
  ],
};
