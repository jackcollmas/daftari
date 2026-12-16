/**
 * App-wide configuration.
 * Everything that a real backend/ops team would tweak lives here so we
 * never hardcode these values deeper in the tree.
 */

export const APP = {
  name: 'Daftari',
  tagline: 'The notebook that counts itself',
  description:
    'Stock, sales and staff records for phone shops — kept in one clean ledger.',
  supportEmail: 'hello@daftari.app',
  year: new Date().getFullYear(),
};

/** Local currency. Change once here and the whole app follows. */
export const CURRENCY = {
  code: 'NGN',
  symbol: '\u20A6', // ₦
  locale: 'en-NG',
};

/** Static media. Files live in /public so Vite serves them from the root. */
export const MEDIA = {
  logo: '/favicon.png', // brand mark + favicon artwork
  productImages: '/products', // drop product photos in /public/products
  productImageExt: 'webp', // extension used when falling back to the SKU
  avatars: '/salesperson', // staff DP photos in /public/salesperson
  admins: '/admin', // admin DP photos in /public/admin
  placeholder: null, // optional: a fallback image URL for missing photos
};

/** User roles. Mirrors what a real API would return. */
export const ROLES = {
  ADMIN: 'admin',
  SALES: 'sales',
};

export const ROLE_LABELS = {
  [ROLES.ADMIN]: 'Admin',
  [ROLES.SALES]: 'Sales girl',
};

/**
 * Route table. Never write a raw path string in a component — import these.
 */
export const ROUTES = {
  home: '/',
  login: '/login',
  admin: {
    root: '/admin',
    overview: '/admin',
    inventory: '/admin/inventory',
    sales: '/admin/sales',
    staff: '/admin/staff',
    settings: '/admin/settings',
  },
  sales: {
    root: '/sales',
    overview: '/sales',
    sell: '/sales/sell',
    history: '/sales/history',
  },
};

/** Where each role lands after login. */
export const HOME_ROUTE_BY_ROLE = {
  [ROLES.ADMIN]: ROUTES.admin.overview,
  [ROLES.SALES]: ROUTES.sales.overview,
};

/** Business rules. */
export const SETTINGS = {
  lowStockThreshold: 3,
  staleSessionMs: 1000 * 60 * 60 * 8, // 8 hours
  apiLatencyMs: [180, 420], // simulated network delay range
};

/** LocalStorage keys, namespaced + versioned. */
export const STORAGE_KEYS = {
  db: 'daftari.db.v4',
  session: 'daftari.session.v1',
};
