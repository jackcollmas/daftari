import { useEffect, useState } from 'react';
import { useShop } from '../../context/ShopContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { CURRENCY, ROLES, ROLE_LABELS, SETTINGS } from '../../config/app.js';
import { resetDemoData } from '../../lib/api.js';
import PageHead from '../../components/PageHead.jsx';
import Card, { CardHeader } from '../../components/ui/Card.jsx';
import Button from '../../components/ui/Button.jsx';
import Field from '../../components/ui/Field.jsx';
import Input from '../../components/ui/Input.jsx';

export default function AdminSettings() {
  const { activeShop, updateShop, activeShopId } = useShop();
  const toast = useToast();
  const [form, setForm] = useState({ name: '', location: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (activeShop) {
      setForm({ name: activeShop.name ?? '', location: activeShop.location ?? '' });
    }
  }, [activeShop]);

  const dirty =
    activeShop &&
    (form.name !== (activeShop.name ?? '') ||
      form.location !== (activeShop.location ?? ''));

  async function save(event) {
    event.preventDefault();
    if (!form.name.trim()) {
      toast.error('A shop needs a name.');
      return;
    }
    setSaving(true);
    try {
      await updateShop({ name: form.name.trim(), location: form.location.trim() });
      toast.success('Shop details saved.');
    } catch (err) {
      toast.error(err.message ?? 'Could not save.');
    } finally {
      setSaving(false);
    }
  }

  function reset() {
    if (
      !window.confirm(
        'Reset all demo data? Stock, sales and staff return to the original sample.',
      )
    ) {
      return;
    }
    resetDemoData();
    window.location.reload();
  }

  return (
    <>
      <PageHead
        title="Settings"
        subtitle="Shop details and the rules that drive the whole app"
      />

      <div className="grid-2 section">
        <Card>
          <CardHeader title="Shop details" subtitle="Shown across the dashboard" />
          <form className="card__body stack gap-4" onSubmit={save}>
            <Field label="Shop name" htmlFor="shop-name">
              <Input
                id="shop-name"
                value={form.name}
                onChange={(event) => setForm((f) => ({ ...f, name: event.target.value }))}
              />
            </Field>
            <Field label="Location" htmlFor="shop-location">
              <Input
                id="shop-location"
                value={form.location}
                onChange={(event) =>
                  setForm((f) => ({ ...f, location: event.target.value }))
                }
              />
            </Field>
            <div className="row" style={{ justifyContent: 'flex-end' }}>
              <Button
                variant="primary"
                type="submit"
                loading={saving}
                disabled={!dirty}
              >
                Save changes
              </Button>
            </div>
          </form>
        </Card>

        <Card>
          <CardHeader title="Business rules" subtitle="Set once, applied everywhere" />
          <div className="card__body">
            <div className="row-list">
              <RuleRow
                label="Currency"
                value={`${CURRENCY.code} (${CURRENCY.symbol})`}
              />
              <RuleRow
                label="Low stock threshold"
                value={`${SETTINGS.lowStockThreshold} units or fewer`}
              />
              <RuleRow
                label="Session length"
                value={`${Math.round(SETTINGS.staleSessionMs / 3_600_000)} hours`}
              />
              <RuleRow label="Admin role" value={ROLE_LABELS[ROLES.ADMIN]} />
              <RuleRow label="Seller role" value={ROLE_LABELS[ROLES.SALES]} />
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Demo data"
          subtitle={`Currently viewing ${activeShop?.name ?? 'a shop'}`}
        />
        <div className="card__body row between wrap gap-4">
          <p className="muted" style={{ maxWidth: '52ch' }}>
            This preview keeps everything in your browser. Resetting restores the
            original sample stock, sales and staff so you can demo it again.
          </p>
          <Button variant="danger" icon="refresh" onClick={reset}>
            Reset demo data
          </Button>
        </div>
      </Card>

      <p className="muted tiny" style={{ marginTop: 'var(--space-5)' }}>
        Shop ID: {activeShopId ?? '—'}
      </p>
    </>
  );
}

function RuleRow({ label, value }) {
  return (
    <div className="row-item">
      <div className="row-item__main">
        <div className="row-item__title">{label}</div>
      </div>
      <div className="row-item__end sale-amount">{value}</div>
    </div>
  );
}
