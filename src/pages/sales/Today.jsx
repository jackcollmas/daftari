import { useMemo } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useShop } from '../../context/ShopContext.jsx';
import { ROUTES } from '../../config/app.js';
import { Link } from '../../lib/router.jsx';
import {
  percentChange,
  seriesByDay,
  summarize,
  topItems,
  withinDay,
} from '../../lib/analytics.js';
import {
  formatMoney,
  formatNumber,
  formatTime,
  relativeDay,
} from '../../lib/format.js';
import PageHead from '../../components/PageHead.jsx';
import Card, { CardHeader } from '../../components/ui/Card.jsx';
import StatCard from '../../components/ui/StatCard.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import ProductImage from '../../components/ui/ProductImage.jsx';
import Icon from '../../components/ui/Icon.jsx';

/** Sales girl's landing page — a live read of her own numbers. */
export default function SalesToday() {
  const { user } = useAuth();
  const { activeShop, items, sales, loading } = useShop();

  const itemById = useMemo(
    () => new Map(items.map((i) => [i.id, i])),
    [items],
  );

  const mine = useMemo(
    () => sales.filter((s) => s.sellerId === user?.id),
    [sales, user],
  );

  const stats = useMemo(() => {
    const today = withinDay(mine, 0);
    const yesterday = withinDay(mine, 1);
    return {
      today: summarize(today),
      yesterday: summarize(yesterday),
      week: summarize(mine),
    };
  }, [mine]);

  const series = useMemo(() => seriesByDay(mine, 7), [mine]);
  const maxRevenue = Math.max(...series.map((d) => d.revenue), 1);

  const top = useMemo(() => topItems(mine, 5), [mine]);
  const maxQty = Math.max(...top.map((t) => t.qty), 1);

  const recent = useMemo(() => mine.slice(0, 6), [mine]);

  if (loading && sales.length === 0) {
    return (
      <div className="loading-center">
        <Spinner size="lg" />
      </div>
    );
  }

  const revenueTrend = percentChange(stats.today.revenue, stats.yesterday.revenue);
  const firstName = user?.name?.split(' ')[0] ?? 'there';

  return (
    <>
      <PageHead
        title={`Hello, ${firstName}`}
        subtitle={`${activeShop?.name ?? 'Your shop'} · here's your day so far`}
        actions={
          <Link className="btn btn--primary" to={ROUTES.sales.sell}>
            <Icon name="plus" size={16} />
            New sale
          </Link>
        }
      />

      <div className="grid-stats section">
        <StatCard
          label="My sales today"
          value={formatMoney(stats.today.revenue)}
          icon="wallet"
          trend={revenueTrend}
          foot="vs yesterday"
        />
        <StatCard
          label="Items sold"
          value={formatNumber(stats.today.units)}
          icon="box"
          foot={`${formatNumber(stats.today.orders)} receipts`}
        />
        <StatCard
          label="My week"
          value={formatMoney(stats.week.revenue, { compact: true })}
          icon="chart"
          foot={`${formatNumber(stats.week.orders)} sales`}
        />
        <StatCard
          label="Average sale"
          value={formatMoney(
            stats.today.orders ? stats.today.revenue / stats.today.orders : 0,
          )}
          icon="receipt"
          foot="per customer"
        />
      </div>

      <div className="grid-2 section">
        <Card>
          <CardHeader
            title="My revenue — last 7 days"
            subtitle="Each bar is one of your trading days"
          />
          <div className="card__body">
            <div className="chart">
              {series.map((day, index) => (
                <div className="chart__col" key={day.ts}>
                  <div className="chart__plot">
                    <div
                      className={`chart__bar ${
                        index === series.length - 1 ? 'is-current' : ''
                      }`}
                      style={{ height: `${(day.revenue / maxRevenue) * 100}%` }}
                      data-value={formatMoney(day.revenue, { compact: true })}
                    />
                  </div>
                  <span className="chart__label">{day.label}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Your best sellers" subtitle="By units, last 7 days" />
          <div className="card__body">
            {top.length ? (
              <div className="bar-list">
                {top.map((item) => (
                  <div className="bar-item" key={item.name}>
                    <span className="bar-item__label">{item.name}</span>
                    <span className="bar-item__value">
                      {formatNumber(item.qty)} sold
                    </span>
                    <div className="bar-item__track">
                      <div
                        className="bar-item__fill"
                        style={{ width: `${(item.qty / maxQty) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon="box"
                title="No sales yet"
                text="Sell something and it will rank here."
              />
            )}
          </div>
        </Card>
      </div>

      <div className="section">
        <Card>
          <CardHeader
            title="Recent receipts"
            subtitle="Your latest sales"
            actions={
              <Link className="btn btn--outline btn--sm" to={ROUTES.sales.history}>
                View all
              </Link>
            }
          />
          <div className="card__body">
            {recent.length ? (
              <div className="row-list">
                {recent.map((sale) => (
                  <div className="row-item" key={sale.id}>
                    <span className="ledger__thumb">
                      <ProductImage
                        item={itemById.get(sale.itemId) ?? sale}
                        iconSize={16}
                      />
                    </span>
                    <div className="row-item__main">
                      <div className="row-item__title">{sale.name}</div>
                      <div className="row-item__sub">
                        {relativeDay(sale.ts)} · {formatTime(sale.ts)} · {sale.qty} ×{' '}
                        {formatMoney(sale.unitPrice)}
                      </div>
                    </div>
                    <div className="row-item__end sale-amount">
                      {formatMoney(sale.unitPrice * sale.qty)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon="cart"
                title="Nothing sold yet"
                text="Start a sale and your receipts will show up here."
                action={
                  <Link className="btn btn--primary" to={ROUTES.sales.sell}>
                    <Icon name="plus" size={16} />
                    New sale
                  </Link>
                }
              />
            )}
          </div>
        </Card>
      </div>
    </>
  );
}
