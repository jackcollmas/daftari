import { Link } from '../lib/router.jsx';
import { APP, CURRENCY, ROUTES } from '../config/app.js';
import { formatMoney } from '../lib/format.js';
import Icon from '../components/ui/Icon.jsx';
import Logo from '../components/ui/Logo.jsx';
import ProductImage from '../components/ui/ProductImage.jsx';

const FEATURES = [
  {
    icon: 'box',
    title: 'Live stock board',
    text: 'Every item, its price and how many are left. Low and out-of-stock lines flag themselves before they cost you a sale.',
  },
  {
    icon: 'cart',
    title: 'One-tap selling',
    text: 'Your sales girl records a sale in seconds and the shelf count drops on its own. No separate record to keep.',
  },
  {
    icon: 'receipt',
    title: 'Daily books',
    text: "Today's takings, profit and best-sellers — read straight off the page, without touching a calculator.",
  },
  {
    icon: 'users',
    title: 'Staff records',
    text: 'Know who sold what. Add or disable a staff login from one screen, and see each person’s numbers.',
  },
  {
    icon: 'store',
    title: 'Many shops, one book',
    text: 'Run more than one branch and switch between them instantly. Compare how each shop is doing.',
  },
  {
    icon: 'shield',
    title: 'Works where you are',
    text: 'Fast on cheap phones and slow data. Your records are kept on the device, so the book never goes blank.',
  },
];

const STEPS = [
  {
    title: 'Add your stock',
    text: 'Type in what is on the shelf — names, prices, how many. Or add items as they arrive.',
  },
  {
    title: 'Sell and record',
    text: 'Ring up each sale as it happens. Daftari keeps the count, the receipts and the history.',
  },
  {
    title: 'Read your numbers',
    text: 'Open the book each evening and see exactly how the day went, per shop and per person.',
  },
];

const PLANS = [
  {
    name: 'Starter',
    price: 0,
    cadence: 'forever',
    tagline: 'For a single counter finding its feet.',
    features: ['1 shop', 'Up to 100 items', '1 staff login', 'Daily sales summary'],
  },
  {
    name: 'Shop',
    price: 7500,
    cadence: 'per month',
    tagline: 'For a busy shop with a small team.',
    featured: true,
    features: [
      'Everything in Starter',
      'Unlimited items',
      'Up to 5 staff logins',
      'Profit & top-seller reports',
      'Priority support',
    ],
  },
  {
    name: 'Multi-shop',
    price: 18000,
    cadence: 'per month',
    tagline: 'For owners running more than one branch.',
    features: [
      'Everything in Shop',
      'Unlimited shops & staff',
      'Cross-branch reports',
      'Dedicated onboarding',
    ],
  },
];

const LEDGER_ROWS = [
  {
    name: 'iPhone 13 128GB',
    meta: 'Blessing · 11:42',
    amount: 685000,
    category: 'phones',
    image: 'iphone13_compressed.webp',
  },
  {
    name: 'Tecno Spark 20',
    meta: 'Aisha · 10:18',
    amount: 298000,
    category: 'phones',
    image: 'tecnospark20_compressed.webp',
  },
  {
    name: 'Bluetooth earbuds',
    meta: 'Blessing · 09:55',
    amount: 36000,
    category: 'audio',
    image: 'bluetoothearbuds_compressed.webp',
  },
];

const LEDGER_BARS = [42, 58, 34, 76, 63, 88, 71];
const PEAK = Math.max(...LEDGER_BARS);

export default function Home() {
  return (
    <div className="home">
      {/* ---------------------------------------------------------- Nav */}
      <header className="site-nav">
        <div className="container site-nav__inner">
          <Link to={ROUTES.home} className="brand brand--ink">
            <Logo />
            <div>
              <div className="brand__name">{APP.name}</div>
              <div className="brand__tag">Records for phone shops</div>
            </div>
          </Link>

          <nav className="site-nav__links">
            <a className="site-nav__link" href="#features">
              Features
            </a>
            <a className="site-nav__link" href="#how">
              How it works
            </a>
            <a className="site-nav__link" href="#pricing">
              Pricing
            </a>
          </nav>

          <div className="site-nav__actions">
            <Link to={ROUTES.login} className="btn btn--ghost btn--sm">
              Sign in
            </Link>
            <Link to={ROUTES.login} className="btn btn--primary btn--sm">
              Open the demo
              <Icon name="arrow-right" size={16} />
            </Link>
          </div>
        </div>
      </header>

      {/* --------------------------------------------------------- Hero */}
      <section className="hero">
        <div className="container hero__grid">
          <div>
            <span className="hero__eyebrow">
              Built for Nigerian phone shops
            </span>
            <h1 className="hero__title">
              Every sale, every phone, <em>accounted for.</em>
            </h1>
            <p className="hero__lede">
              {APP.name} keeps your stock, sales and staff records in one clean
              ledger — so you stop guessing what is on the shelf and who sold
              what.
            </p>

            <div className="hero__cta">
              <Link to={ROUTES.login} className="btn btn--primary btn--lg">
                Open the demo
                <Icon name="arrow-right" size={17} />
              </Link>
              <a href="#how" className="btn btn--outline btn--lg">
                See how it works
              </a>
            </div>

            <div className="hero__trust">
              <div className="hero__trust-item">
                <div className="n">2 min</div>
                <div className="l">to set up a shop</div>
              </div>
              <div className="hero__trust-item">
                <div className="n">On-device</div>
                <div className="l">records, no signal needed</div>
              </div>
              <div className="hero__trust-item">
                <div className="n">{CURRENCY.symbol}0</div>
                <div className="l">to try the pilot</div>
              </div>
            </div>
          </div>

          {/* Ledger preview */}
          <div className="ledger">
            <div className="ledger__head">
              <div>
                <div className="ledger__total-label">Sales today</div>
                <div className="ledger__total">{formatMoney(1284500)}</div>
              </div>
              <span className="badge badge--success" dot>
                +18% vs yesterday
              </span>
            </div>

            <div className="ledger__bars">
              {LEDGER_BARS.map((h, i) => (
                <div
                  key={i}
                  className={`ledger__bar ${h === PEAK ? 'is-peak' : ''}`}
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>

            <div className="ledger__rows">
              {LEDGER_ROWS.map((row) => (
                <div className="ledger__row" key={row.name}>
                  <span className="ledger__thumb">
                    <ProductImage item={row} iconSize={16} />
                  </span>
                  <div>
                    <div className="name">{row.name}</div>
                    <div className="meta">{row.meta}</div>
                  </div>
                  <div className="amt">{formatMoney(row.amount)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------- Features */}
      <section className="section-block section-block--tint" id="features">
        <div className="container">
          <div className="section-head section-head--center">
            <span className="eyebrow">What it does</span>
            <h2 className="section-head__title">
              Built for the way phone shops actually run
            </h2>
            <p className="section-head__lede">
              Not another spreadsheet. A register that knows your stock levels,
              your prices and your people.
            </p>
          </div>

          <div className="grid-3">
            {FEATURES.map((f, i) => (
              <article className="feature-card" key={f.title}>
                <span
                  className={`feature-card__icon ${
                    i % 2 === 1 ? 'feature-card__icon--gold' : ''
                  }`}
                >
                  <Icon name={f.icon} size={21} />
                </span>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* -------------------------------------------------- How it works */}
      <section className="section-block" id="how">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">How it works</span>
            <h2 className="section-head__title">
              From shelf to ledger in three steps
            </h2>
          </div>

          <div className="steps">
            {STEPS.map((s) => (
              <div className="step" key={s.title}>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                <div className="step__line" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------- Pricing */}
      <section className="section-block section-block--tint" id="pricing">
        <div className="container">
          <div className="section-head section-head--center">
            <span className="eyebrow">Pricing</span>
            <h2 className="section-head__title">Simple plans, in Naira</h2>
            <p className="section-head__lede">
              Start free. Upgrade when the shop outgrows the notebook.
            </p>
          </div>

          <div className="pricing">
            {PLANS.map((plan) => (
              <div
                className={`price-card ${
                  plan.featured ? 'price-card--featured' : ''
                }`}
                key={plan.name}
              >
                {plan.featured ? (
                  <span className="price-card__flag badge badge--brand">
                    Most popular
                  </span>
                ) : null}
                <div>
                  <div className="price-card__name">{plan.name}</div>
                  <div className="price-card__amount">
                    {plan.price === 0 ? 'Free' : formatMoney(plan.price)}
                    <span> /{plan.cadence}</span>
                  </div>
                </div>
                <p className="tiny muted">{plan.tagline}</p>
                <ul className="price-card__list">
                  {plan.features.map((f) => (
                    <li key={f}>
                      <Icon name="check" size={15} />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  to={ROUTES.login}
                  className={`btn btn--block ${
                    plan.featured ? 'btn--primary' : 'btn--outline'
                  }`}
                >
                  {plan.price === 0 ? 'Start free' : `Choose ${plan.name}`}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------ CTA band */}
      <section className="section-block">
        <div className="container">
          <div className="cta-band">
            <h2>Ready to stop guessing?</h2>
            <p>
              Open the demo with a sample shop and see your whole business on one
              page.
            </p>
            <div className="hero__cta">
              <Link to={ROUTES.login} className="btn btn--gold btn--lg">
                Open the demo
                <Icon name="arrow-right" size={17} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer__grid">
            <div className="footer__col">
              <Link to={ROUTES.home} className="brand brand--ink">
                <Logo />
                <div>
                  <div className="brand__name">{APP.name}</div>
                </div>
              </Link>
              <p
                className="tiny muted"
                style={{ marginTop: 'var(--space-3)', maxWidth: '34ch' }}
              >
                {APP.description}
              </p>
            </div>
            <div className="footer__col">
              <h4>Product</h4>
              <a href="#features">Features</a>
              <a href="#pricing">Pricing</a>
              <a href="#how">How it works</a>
            </div>
            <div className="footer__col">
              <h4>Shop types</h4>
              <a href="#features">Phone shops</a>
              <a href="#features">Accessory kiosks</a>
              <a href="#features">Repair desks</a>
            </div>
            <div className="footer__col">
              <h4>Contact</h4>
              <a href={`mailto:${APP.supportEmail}`}>{APP.supportEmail}</a>
              <Link to={ROUTES.login}>Sign in</Link>
            </div>
          </div>
          <div className="footer__bottom">
            <span>
              © {APP.year} {APP.name}. A prototype.
            </span>
            <span>Made for the people who count.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
