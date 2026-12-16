import { useMemo, useState } from 'react';
import { useShop } from '../../context/ShopContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { SETTINGS } from '../../config/app.js';
import { CATEGORIES } from '../../config/catalog.js';
import { formatMoney } from '../../lib/format.js';
import PageHead from '../../components/PageHead.jsx';
import Card, { CardHeader } from '../../components/ui/Card.jsx';
import Button from '../../components/ui/Button.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Input from '../../components/ui/Input.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import ProductImage from '../../components/ui/ProductImage.jsx';
import Icon from '../../components/ui/Icon.jsx';

/** Point of sale — pick items on the left, build the receipt on the right. */
export default function SalesSell() {
  const { items, recordSale } = useShop();
  const toast = useToast();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [cart, setCart] = useState({}); // itemId -> qty
  const [saving, setSaving] = useState(false);

  const available = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((item) => item.qty > 0)
      .filter((item) => category === 'all' || item.category === category)
      .filter(
        (item) =>
          !q ||
          item.name.toLowerCase().includes(q) ||
          (item.sku ?? '').toLowerCase().includes(q),
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [items, query, category]);

  const lines = useMemo(
    () =>
      Object.entries(cart)
        .map(([itemId, qty]) => ({
          item: items.find((i) => i.id === itemId),
          qty,
        }))
        .filter((line) => line.item && line.qty > 0),
    [cart, items],
  );

  const total = lines.reduce((sum, line) => sum + line.item.price * line.qty, 0);
  const units = lines.reduce((sum, line) => sum + line.qty, 0);

  function add(item) {
    setCart((prev) => {
      const current = prev[item.id] ?? 0;
      if (current >= item.qty) return prev; // never exceed what's on the shelf
      return { ...prev, [item.id]: current + 1 };
    });
  }

  function setQty(item, qty) {
    setCart((prev) => {
      const next = { ...prev };
      if (qty <= 0) delete next[item.id];
      else next[item.id] = Math.min(qty, item.qty);
      return next;
    });
  }

  function clear() {
    setCart({});
  }

  async function checkout() {
    if (!lines.length) return;
    setSaving(true);
    try {
      await recordSale(
        lines.map((line) => ({ itemId: line.item.id, qty: line.qty })),
      );
      toast.success(`Sale recorded · ${formatMoney(total)}`);
      setCart({});
    } catch (err) {
      toast.error(err.message ?? 'Could not record the sale.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHead
        title="Sell"
        subtitle="Tap items to build the receipt, then record it"
      />

      <div className="pos">
        <div>
          <div className="toolbar">
            <div className="searchbar">
              <span className="searchbar__icon">
                <Icon name="search" size={16} />
              </span>
              <Input
                placeholder="Search by name or SKU"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label="Search items"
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
            </div>
          </div>

          {available.length ? (
            <div className="item-grid">
              {available.map((item) => {
                const inCart = cart[item.id] ?? 0;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="pick-card"
                    onClick={() => add(item)}
                  >
                    <div className="pick-card__top">
                      <span
                        className={`ledger__thumb thumb--${item.category}`}
                      >
                        <ProductImage item={item} iconSize={16} />
                      </span>
                      <span className="pick-card__name">{item.name}</span>
                    </div>
                    <div className="pick-card__foot">
                      <span className="item-card__price">
                        {formatMoney(item.price)}
                      </span>
                      <Badge
                        variant={
                          item.qty <= SETTINGS.lowStockThreshold
                            ? 'warning'
                            : 'neutral'
                        }
                      >
                        {inCart ? `${inCart} in cart · ` : ''}
                        {item.qty} left
                      </Badge>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon="box"
              title="Nothing to sell here"
              text="Try another search or category — or check the stock list."
            />
          )}
        </div>

        <Card className="pos__cart">
          <CardHeader
            title="Current sale"
            subtitle={lines.length ? `${units} item${units > 1 ? 's' : ''}` : 'Nothing added yet'}
          />
          <div className="card__body">
            {lines.length ? (
              <>
                <div className="stack">
                  {lines.map((line) => (
                    <div className="cart-line" key={line.item.id}>
                      <div className="grow">
                        <div className="cart-line__name">{line.item.name}</div>
                        <div className="cart-line__price">
                          {formatMoney(line.item.price)} each
                        </div>
                      </div>
                      <div className="stepper">
                        <button
                          type="button"
                          onClick={() => setQty(line.item, line.qty - 1)}
                          aria-label={`Remove one ${line.item.name}`}
                        >
                          <Icon name="minus" size={14} />
                        </button>
                        <span>{line.qty}</span>
                        <button
                          type="button"
                          onClick={() => setQty(line.item, line.qty + 1)}
                          disabled={line.qty >= line.item.qty}
                          aria-label={`Add one ${line.item.name}`}
                        >
                          <Icon name="plus" size={14} />
                        </button>
                      </div>
                      <div className="cart-line__amt">
                        {formatMoney(line.item.price * line.qty)}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="cart-total">
                  <span className="cart-total__label">Total</span>
                  <span className="cart-total__value">{formatMoney(total)}</span>
                </div>

                <div className="stack gap-2">
                  <Button
                    variant="primary"
                    block
                    icon="check"
                    loading={saving}
                    onClick={checkout}
                  >
                    Record sale
                  </Button>
                  <Button variant="ghost" block onClick={clear}>
                    Clear
                  </Button>
                </div>
              </>
            ) : (
              <EmptyState
                icon="cart"
                title="Cart is empty"
                text="Tap an item to add it to the sale."
              />
            )}
          </div>
        </Card>
      </div>
    </>
  );
}
