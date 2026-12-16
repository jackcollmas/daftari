import { useMemo, useState } from 'react';
import { useShop } from '../../context/ShopContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { SETTINGS } from '../../config/app.js';
import { CATEGORIES } from '../../config/catalog.js';
import { formatMoney, formatNumber } from '../../lib/format.js';
import PageHead from '../../components/PageHead.jsx';
import Button from '../../components/ui/Button.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Field from '../../components/ui/Field.jsx';
import Input from '../../components/ui/Input.jsx';
import Select from '../../components/ui/Select.jsx';
import Modal from '../../components/ui/Modal.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import ProductImage from '../../components/ui/ProductImage.jsx';
import Icon from '../../components/ui/Icon.jsx';

const CATEGORY_OPTIONS = CATEGORIES.map((c) => ({ value: c.id, label: c.label }));

function stockBadge(qty) {
  if (qty === 0) return { variant: 'danger', text: 'Out of stock' };
  if (qty <= SETTINGS.lowStockThreshold) return { variant: 'warning', text: `${qty} left` };
  return { variant: 'success', text: `${qty} in stock` };
}

export default function AdminInventory() {
  const { activeShop, items, addItem, updateItem, removeItem, adjustQty } = useShop();
  const toast = useToast();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [lowOnly, setLowOnly] = useState(false);
  const [editor, setEditor] = useState(null); // null | 'new' | item

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((item) => category === 'all' || item.category === category)
      .filter((item) => !lowOnly || item.qty <= SETTINGS.lowStockThreshold)
      .filter(
        (item) =>
          !q ||
          item.name.toLowerCase().includes(q) ||
          (item.sku ?? '').toLowerCase().includes(q),
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [items, query, category, lowOnly]);

  const lowCount = items.filter((i) => i.qty <= SETTINGS.lowStockThreshold).length;

  async function save(values) {
    if (editor === 'new') {
      const item = await addItem(values);
      toast.success(`Added ${item.name}`);
    } else {
      const item = await updateItem(editor.id, values);
      toast.success(`Saved ${item.name}`);
    }
  }

  async function remove() {
    if (!window.confirm(`Remove ${editor.name} from inventory?`)) return;
    await removeItem(editor.id);
    toast.info(`Removed ${editor.name}`);
    setEditor(null);
  }

  async function bump(item) {
    await adjustQty(item.id, 1);
  }

  return (
    <>
      <PageHead
        title="Inventory"
        subtitle={`${formatNumber(items.length)} items · ${formatNumber(lowCount)} need restocking`}
        actions={
          <Button variant="primary" icon="plus" onClick={() => setEditor('new')}>
            Add item
          </Button>
        }
      />

      <div className="toolbar">
        <div className="searchbar">
          <span className="searchbar__icon">
            <Icon name="search" size={16} />
          </span>
          <Input
            placeholder="Search by name or SKU"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Search inventory"
          />
        </div>
        <div className="toolbar__chips">
          <button
            type="button"
            className={`chip ${category === 'all' ? 'is-active' : ''}`}
            onClick={() => setCategory('all')}
          >
            All
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`chip ${category === c.id ? 'is-active' : ''}`}
              onClick={() => setCategory(c.id)}
            >
              {c.label}
            </button>
          ))}
          <button
            type="button"
            className={`chip ${lowOnly ? 'is-active' : ''}`}
            onClick={() => setLowOnly((value) => !value)}
          >
            Low stock
          </button>
        </div>
      </div>

      {visible.length ? (
        <div className="item-grid">
          {visible.map((item) => {
            const stock = stockBadge(item.qty);
            return (
              <article className="item-card" key={item.id}>
                <div className={`item-card__thumb thumb--${item.category}`}>
                  <ProductImage item={item} iconSize={34} />
                </div>
                <div>
                  <div className="item-card__name">{item.name}</div>
                  <div className="row-item__sub">{item.sku}</div>
                </div>
                <div className="item-card__meta">
                  <span className="item-card__price">{formatMoney(item.price)}</span>
                  <Badge variant={stock.variant}>{stock.text}</Badge>
                </div>
                <div className="item-card__actions">
                  <Button
                    size="sm"
                    variant="outline"
                    icon="edit"
                    onClick={() => setEditor(item)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    icon="plus"
                    onClick={() => bump(item)}
                    aria-label={`Add one ${item.name}`}
                  />
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon="box"
          title="Nothing matches"
          text="Try a different search, or add a new item to this shop."
          action={
            <Button variant="primary" icon="plus" onClick={() => setEditor('new')}>
              Add item
            </Button>
          }
        />
      )}

      {editor ? (
        <ItemForm
          key={editor === 'new' ? 'new' : editor.id}
          initial={editor === 'new' ? null : editor}
          onSubmit={save}
          onDelete={editor === 'new' ? undefined : remove}
          onClose={() => setEditor(null)}
        />
      ) : null}

      <p className="muted tiny" style={{ marginTop: 'var(--space-5)' }}>
        Selling at {activeShop?.name ?? 'this shop'} · prices in Naira.
      </p>
    </>
  );
}

function ItemForm({ initial, onSubmit, onDelete, onClose }) {
  const isNew = !initial;
  const [form, setForm] = useState(() => ({
    name: initial?.name ?? '',
    category: initial?.category ?? CATEGORIES[0].id,
    sku: initial?.sku ?? '',
    cost: initial?.cost ?? '',
    price: initial?.price ?? '',
    qty: initial?.qty ?? '',
  }));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const update = (key) => (event) =>
    setForm((prev) => ({ ...prev, [key]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.name.trim()) {
      setError('Give the item a name.');
      return;
    }
    if (!(Number(form.price) > 0)) {
      setError('Set a selling price above zero.');
      return;
    }
    setSaving(true);
    try {
      await onSubmit({
        name: form.name.trim(),
        category: form.category,
        sku: form.sku.trim(),
        cost: Number(form.cost) || 0,
        price: Number(form.price) || 0,
        qty: Number(form.qty) || 0,
      });
      onClose();
    } catch (err) {
      setError(err.message ?? 'Could not save this item.');
      setSaving(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={isNew ? 'Add item' : 'Edit item'}
      subtitle={isNew ? 'New stock for this shop' : initial.sku}
      footer={
        <div className="row between" style={{ width: '100%' }}>
          {onDelete ? (
            <Button variant="ghost" icon="trash" type="button" onClick={onDelete}>
              Delete
            </Button>
          ) : (
            <span />
          )}
          <div className="row gap-3">
            <Button variant="outline" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="primary"
              type="submit"
              form="item-form"
              loading={saving}
            >
              {isNew ? 'Add item' : 'Save changes'}
            </Button>
          </div>
        </div>
      }
    >
      <form id="item-form" className="stack gap-4" onSubmit={handleSubmit}>
        <Field label="Item name" htmlFor="item-name">
          <Input
            id="item-name"
            value={form.name}
            onChange={update('name')}
            placeholder="e.g. iPhone 13 128GB"
            autoFocus
          />
        </Field>

        <div className="row gap-3 wrap">
          <div className="grow">
            <Field label="Category" htmlFor="item-category">
              <Select
                id="item-category"
                options={CATEGORY_OPTIONS}
                value={form.category}
                onChange={update('category')}
              />
            </Field>
          </div>
          <div className="grow">
            <Field label="SKU" hint="Optional" htmlFor="item-sku">
              <Input
                id="item-sku"
                value={form.sku}
                onChange={update('sku')}
                placeholder="Auto-generated"
              />
            </Field>
          </div>
        </div>

        <div className="row gap-3 wrap">
          <div className="grow">
            <Field label="Cost price (₦)" htmlFor="item-cost">
              <Input
                id="item-cost"
                type="number"
                min="0"
                inputMode="numeric"
                value={form.cost}
                onChange={update('cost')}
                placeholder="0"
              />
            </Field>
          </div>
          <div className="grow">
            <Field label="Selling price (₦)" htmlFor="item-price">
              <Input
                id="item-price"
                type="number"
                min="0"
                inputMode="numeric"
                value={form.price}
                onChange={update('price')}
                placeholder="0"
              />
            </Field>
          </div>
          <div className="grow">
            <Field label="Quantity" htmlFor="item-qty">
              <Input
                id="item-qty"
                type="number"
                min="0"
                inputMode="numeric"
                value={form.qty}
                onChange={update('qty')}
                placeholder="0"
              />
            </Field>
          </div>
        </div>

        {error ? <p className="field__error">{error}</p> : null}
      </form>
    </Modal>
  );
}
