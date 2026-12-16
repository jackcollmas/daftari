import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from '../lib/router.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { APP, HOME_ROUTE_BY_ROLE } from '../config/app.js';
import { DEMO_LOGINS } from '../config/demo.js';
import Icon from '../components/ui/Icon.jsx';
import Button from '../components/ui/Button.jsx';
import Field from '../components/ui/Field.jsx';
import Input from '../components/ui/Input.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import Logo from '../components/ui/Logo.jsx';

export default function Login() {
  const { login, isAuthenticated, homeRoute } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) navigate(homeRoute, { replace: true });
  }, [isAuthenticated, homeRoute, navigate]);

  const update = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    if (error) setError(null);
  };

  const fillDemo = (account) => {
    setForm({ username: account.username, password: account.password });
    setError(null);
  };

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.username || !form.password) {
      setError('Enter your username and password.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const account = await login(form);
      const dest = location.state?.from ?? HOME_ROUTE_BY_ROLE[account.role];
      toast.success(`Welcome back, ${account.name.split(' ')[0]}`);
      navigate(dest, { replace: true });
    } catch (err) {
      setError(err.message ?? 'Could not sign you in.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth">
      <aside className="auth__aside">
        <div className="brand">
          <Logo />
          <div>
            <div className="brand__name">{APP.name}</div>
            <div className="brand__tag">{APP.tagline}</div>
          </div>
        </div>

        <div className="auth__quote">
          <p>
            “I used to keep the shop in my head and a torn notebook. Now the
            numbers are just there.”
          </p>
          <footer>— a shop owner, Computer Village</footer>
        </div>

        <div className="row gap-4" style={{ position: 'relative', flexWrap: 'wrap' }}>
          <div className="row gap-2" style={{ color: 'var(--shell-ink-muted)' }}>
            <Icon name="shield" size={16} />
            <span className="tiny">Records stay on your device</span>
          </div>
          <div className="row gap-2" style={{ color: 'var(--shell-ink-muted)' }}>
            <Icon name="zap" size={16} />
            <span className="tiny">Works on any phone</span>
          </div>
        </div>
      </aside>

      <section className="auth__panel">
        <div className="auth__card">
          <div className="auth__head">
            <h1>Welcome back</h1>
            <p className="muted">
              Sign in to open today’s book.
            </p>
          </div>

          <form className="auth__form" onSubmit={handleSubmit}>
            {error ? (
              <div className="auth-alert">
                <Icon name="alert" size={16} />
                <span>{error}</span>
              </div>
            ) : null}

            <Field label="Username" htmlFor="username">
              <Input
                id="username"
                name="username"
                autoComplete="username"
                placeholder="e.g. grace"
                value={form.username}
                onChange={update('username')}
                invalid={Boolean(error)}
              />
            </Field>

            <Field label="Password" htmlFor="password">
              <div className="input-group">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={update('password')}
                  invalid={Boolean(error)}
                  style={{ paddingRight: 'var(--space-10)' }}
                />
                <button
                  type="button"
                  className="icon-btn icon-btn--sm input-group__affix"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  <Icon name={showPassword ? 'eye-off' : 'eye'} size={16} />
                </button>
              </div>
            </Field>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              block
              loading={submitting}
            >
              {submitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>

          <div className="demo-accounts">
            <div className="demo-accounts__title">Or use a demo account</div>
            <div className="demo-accounts__list">
              {DEMO_LOGINS.map((account) => (
                <button
                  key={account.username}
                  type="button"
                  className="demo-account"
                  onClick={() => fillDemo(account)}
                >
                  <Avatar
                    user={account}
                    size="sm"
                    variant={account.role === 'admin' ? 'brand' : 'gold'}
                  />
                  <div>
                    <div className="demo-account__name">{account.name}</div>
                    <div className="demo-account__meta">{account.hint}</div>
                  </div>
                  <Icon
                    className="demo-account__go"
                    name="chevron-right"
                    size={16}
                  />
                </button>
              ))}
            </div>
            <p className="tiny muted" style={{ marginTop: 'var(--space-3)' }}>
              Tapping a name fills the form — the shared password is{' '}
              <strong>daftari</strong>.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
