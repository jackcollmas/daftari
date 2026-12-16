import { useMemo, useState } from 'react';
import { useShop } from '../../context/ShopContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { bySeller, salesSince } from '../../lib/analytics.js';
import { formatMoney, formatNumber } from '../../lib/format.js';
import PageHead from '../../components/PageHead.jsx';
import Avatar from '../../components/ui/Avatar.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Field from '../../components/ui/Field.jsx';
import Input from '../../components/ui/Input.jsx';
import Modal from '../../components/ui/Modal.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import Icon from '../../components/ui/Icon.jsx';

export default function AdminStaff() {
  const { staff, sales, addStaff, setStaffActive, removeStaff } = useShop();
  const toast = useToast();
  const [adding, setAdding] = useState(false);
  const [pending, setPending] = useState(null);

  const totals = useMemo(() => {
    const week = salesSince(sales, 7);
    return new Map(bySeller(week).map((entry) => [entry.sellerId, entry]));
  }, [sales]);

  async function toggle(member, active) {
    setPending(member.id);
    try {
      await setStaffActive(member.id, active);
      toast.success(`${active ? 'Enabled' : 'Disabled'} ${member.name}`);
    } catch (err) {
      toast.error(err.message ?? 'Could not update this account.');
    } finally {
      setPending(null);
    }
  }

  async function remove(member) {
    if (!window.confirm(`Remove ${member.name}? Their past sales stay on record.`)) return;
    await removeStaff(member.id);
    toast.info(`Removed ${member.name}`);
  }

  return (
    <>
      <PageHead
        title="Staff"
        subtitle={`${formatNumber(staff.length)} sales accounts at this shop`}
        actions={
          <Button variant="primary" icon="plus" onClick={() => setAdding(true)}>
            Add staff
          </Button>
        }
      />

      {staff.length ? (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Username</th>
                <th>Phone</th>
                <th className="num">Sales (7d)</th>
                <th>Status</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {staff.map((member) => {
                const entry = totals.get(member.id);
                return (
                  <tr key={member.id}>
                    <td>
                      <div className="row gap-3">
                        <Avatar user={member} size="sm" />
                        <span className="cell-strong">{member.name}</span>
                      </div>
                    </td>
                    <td>@{member.username}</td>
                    <td>{member.phone || '—'}</td>
                    <td className="num cell-strong">
                      {formatMoney(entry?.revenue ?? 0, { compact: true })}
                    </td>
                    <td>
                      {member.active ? (
                        <Badge variant="success" dot>
                          Active
                        </Badge>
                      ) : (
                        <Badge variant="neutral" dot>
                          Disabled
                        </Badge>
                      )}
                    </td>
                    <td>
                      <div className="row gap-2" style={{ justifyContent: 'flex-end' }}>
                        <label className="switch" title={member.active ? 'Disable' : 'Enable'}>
                          <input
                            type="checkbox"
                            checked={member.active}
                            disabled={pending === member.id}
                            onChange={(event) => toggle(member, event.target.checked)}
                            aria-label={`${member.active ? 'Disable' : 'Enable'} ${member.name}`}
                          />
                          <span className="switch__track" />
                        </label>
                        <button
                          type="button"
                          className="icon-btn icon-btn--sm"
                          onClick={() => remove(member)}
                          aria-label={`Remove ${member.name}`}
                        >
                          <Icon name="trash" size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          icon="users"
          title="No sales accounts yet"
          text="Add the girls who sell at this shop so their receipts are tracked."
          action={
            <Button variant="primary" icon="plus" onClick={() => setAdding(true)}>
              Add staff
            </Button>
          }
        />
      )}

      {adding ? <StaffForm onClose={() => setAdding(false)} /> : null}
    </>
  );
}

function StaffForm({ onClose }) {
  const { addStaff } = useShop();
  const toast = useToast();
  const [form, setForm] = useState({ name: '', username: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const update = (key) => (event) =>
    setForm((prev) => ({ ...prev, [key]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.name.trim()) {
      setError('Enter a name.');
      return;
    }
    if (!form.username.trim()) {
      setError('Enter a username for signing in.');
      return;
    }
    setSaving(true);
    try {
      const member = await addStaff(form);
      toast.success(`Added ${member.name}`);
      onClose();
    } catch (err) {
      setError(err.message ?? 'Could not add this account.');
      setSaving(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Add staff"
      subtitle="They will sign in with these details"
      footer={
        <>
          <Button variant="outline" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" form="staff-form" loading={saving}>
            Add account
          </Button>
        </>
      }
    >
      <form id="staff-form" className="stack gap-4" onSubmit={handleSubmit}>
        <Field label="Full name" htmlFor="staff-name">
          <Input
            id="staff-name"
            value={form.name}
            onChange={update('name')}
            placeholder="e.g. Blessing Okoro"
            autoFocus
          />
        </Field>
        <div className="row gap-3 wrap">
          <div className="grow">
            <Field label="Username" htmlFor="staff-username">
              <Input
                id="staff-username"
                value={form.username}
                onChange={update('username')}
                placeholder="blessing"
              />
            </Field>
          </div>
          <div className="grow">
            <Field label="Phone" hint="Optional" htmlFor="staff-phone">
              <Input
                id="staff-phone"
                value={form.phone}
                onChange={update('phone')}
                placeholder="0803 000 0000"
              />
            </Field>
          </div>
        </div>
        <Field label="Password" hint="Defaults to 'daftari' if left blank" htmlFor="staff-password">
          <Input
            id="staff-password"
            type="text"
            value={form.password}
            onChange={update('password')}
            placeholder="daftari"
          />
        </Field>
        {error ? <p className="field__error">{error}</p> : null}
      </form>
    </Modal>
  );
}
