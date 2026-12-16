# Daftari

> The notebook that counts itself.

Daftari is a lightweight stock, sales and staff ledger for phone shops. Every item, sale and team member lives in one clean book — so a shop owner can see what's on the shelf, what sold today and who sold it, without reaching for a calculator.

This is a **front-end prototype**: the whole app runs in the browser against a simulated backend, with demo data kept in `localStorage`. No server, no database, no login provider.

---

## Quick start

```bash
npm install
npm run dev      # start the dev server (Vite) on http://localhost:5173
```

Other scripts:

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with HMR |
| `npm run build` | Build a production bundle into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint over the project |

---

## Demo accounts

Open `/login` and tap a name to auto-fill the form. The shared password is **`daftari`**.

| Name | Username | Role | Shop |
| --- | --- | --- | --- |
| Grace Adeniyi | `grace` | Admin | Sultan Gadgets — Ikeja |
| Tunde Balogun | `tunde` | Admin | Sultan Gadgets — Yaba |
| Blessing Okoro | `blessing` | Sales girl | Sultan Gadgets — Ikeja |
| Aisha Bello | `aisha` | Sales girl | Sultan Gadgets — Ikeja |
| Chidinma Obi | `chidinma` | Sales girl | Sultan Gadgets — Yaba |

> An admin lands on the admin dashboard and can switch between branches. A sales girl is pinned to her own shop and lands on her selling screen.

---

## Features

**For the owner (admin)**

- **Overview** — today's takings, profit, units sold, low-stock flags, top sellers and a live activity feed.
- **Inventory** — the full stock board with prices, quantities and self-flagging low / out-of-stock lines. Add, edit, restock or remove items.
- **Sales** — every receipt with a date filter, so you can read the books per day, per person or per item.
- **Staff** — add or disable sales logins and see each person's numbers.
- **Settings** — shop details and the business rules that drive the app (currency, low-stock threshold, session length), plus a one-tap demo-data reset.

**For the sales girl**

- **Today** — her own takings, units and a running list of what she's sold.
- **Sell** — a one-tap selling screen; the shelf count drops on its own as sales are recorded.
- **History** — her receipts over time.

**Across the app**

- Multiple shops in one book, with instant switching for admins.
- Real product photos and staff avatars throughout.
- Fast and minimal — built to feel at home on cheap phones and slow data.

---

## Tech stack

- **React 19** + **Vite 8**
- **Plain CSS** with design tokens (no UI framework)
- **No runtime dependencies beyond React** — routing is a tiny built-in router (see [router note](#a-note-on-routing))
- Everything data-shaped lives behind one simulated API layer

---

## Project structure

```
src/
├─ config/          # app-wide configuration — the knobs a real ops team would turn
│  ├─ app.js        # app meta, currency, media paths, roles, routes, storage keys
│  ├─ catalog.js    # product categories
│  ├─ demo.js       # quick-fill demo logins shown on the sign-in screen
│  └─ navigation.js # sidebar links per role
├─ context/         # Auth, active Shop and Toast providers
├─ data/            # the seed dataset (shops, items, users, sales, activity)
├─ lib/
│  ├─ api.js        # the simulated backend (auth, shops, items, sales, staff)
│  ├─ analytics.js  # reporting helpers (totals, top sellers, trends)
│  ├─ format.js     # money / number / date formatting
│  ├─ media.js      # resolves product photos and avatars to their public paths
│  ├─ router.jsx    # a minimal client-side router
│  └─ storage.js    # safe localStorage read/write
├─ components/      # layout shell + reusable UI primitives
├─ pages/           # Home, Login, and the admin / sales route screens
├─ routes/          # route guards
├─ styles/          # tokens, base, layout, components, pages
├─ App.jsx          # route table
└─ main.jsx         # entry point
public/
├─ products/        # product photos
├─ salesperson/     # sales-girl avatars
├─ admin/           # admin avatars
└─ favicon.png      # brand mark
```

---

## Data & persistence

There is no server. [`src/lib/api.js`](src/lib/api.js) is a **simulated backend**: every method is `async`, adds a small artificial latency, and returns plain data in the shape a real REST/Supabase layer would.

- The dataset is seeded from [`src/data/seed.js`](src/data/seed.js) on first run.
- It's then persisted to `localStorage` under a versioned key (`daftari.db.v4`).
- Swapping to a live API later means editing `api.js` and pointing the calls at `fetch('/api/...')` — the rest of the app doesn't change.

**Resetting the demo data:** go to **Settings → Demo data → Reset**, or clear the `daftari.*` keys in your browser. Bumping the `db` key in [`src/config/app.js`](src/config/app.js) forces a fresh seed on the next load.

---

## Adding your own media

All static media lives in [`public/`](public) and is referenced through [`src/config/app.js`](src/config/app.js) (`MEDIA`) — no hardcoded paths in components.

- **Product photos** → drop files in `public/products/`. Items fall back to their `sku`-based filename when no explicit `image` is set.
- **Staff avatars** → `public/salesperson/` (sales girls) and `public/admin/` (admins). Admins resolve from `/admin`, everyone else from `/salesperson`.

Anything you omit falls back to a tidy initials badge or a category icon, so the UI never looks broken.

---

## Configuration

The values you're most likely to change are in [`src/config/app.js`](src/config/app.js):

- `APP` — product name, tagline, description, support email
- `CURRENCY` — code, symbol and locale (defaults to Nigerian Naira)
- `MEDIA` — where product photos and avatars live
- `ROLES` / `ROUTES` — user roles and the route table
- `SETTINGS` — low-stock threshold, session length, simulated API latency

### A note on routing

Import paths like `react-router-dom` aren't used here. Instead, [`src/lib/router.jsx`](src/lib/router.jsx) is a small stand-in for the slice of `react-router-dom` this app needs (`Router`, `Routes`, `Route`, `Outlet`, `Link`, `NavLink`, `Navigate`, `useLocation`, `useNavigate`, `useParams`). It keeps the prototype dependency-light. To switch to the real thing, install `react-router-dom`, repoint the imports under `src/`, and delete that file.

---

## Disclaimer

This is a demo/prototype. Authentication is faked, all data is sample data, and everything is stored locally in the browser — it is **not** intended to hold real business records as-is.

---

## License

No license has been chosen yet. If you intend this to be used or reused publicly, add a `LICENSE` file (MIT and Apache-2.0 are common, permissive choices).
