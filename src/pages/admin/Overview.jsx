import { useMemo } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useShop } from '../../context/ShopContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { ROUTES, SETTINGS } from '../../config/app.js';
import { Link } from '../../lib/router.jsx';
import {
  bySeller,
  percentChange,
  profit,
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
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Avatar from '../../components/ui/Avatar.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import ProductImage from '../../components/ui/ProductImage.jsx';
import Icon from '../../components/ui/Icon.jsx';

const ACTIVITY_ICON = { sale: 'cart', stock: 'box', alert: 'alert' };

export default function AdminOverview() {
  const { user } = useAuth();
  const { activeShop, items, sales, staff, activity, loading, adjustQty } = useShop();
  const toast = useToast();

  const stats = useMemo(() => {
    const today = withinDay(sales, 0);
    const yesterday = withinDay(sales, 1);
    return {
      today: summarize(today),
      yesterday: summarize(yesterday),
      week: summarize(sales),
    };
  }, [sales]);

  const series = useMemo(() => seriesByDay(sales, 7), [sales]);
  const maxRevenue = Math.max(...series.map((d) => d.revenue), 1);

  const top = useMemo(() => topItems(sales, 5), [sales]);
  const maxQty = Math.max(...top.map((t) => t.qty), 1);

  const lowStock = useMemo(
    () =>
      items
        .filter((i) => i.qty <= SETTINGS.lowStockThreshold)
        .sort((a, b) => a.qty - b.qty),
    [items],
  );

  const sellerName = useMemo(() => {
    const map = new Map(sales.map((s) => [s.sellerId, s.sellerName]));
    if (user) map.set(user.id, user.name);
    return (id) => map.get(id) ?? staff.find((s) => s.id === id)?.name ?? 'Team';
  }, [sales, staff, user]);

  const sellerUser = useMemo(() => {
    const map = new Map(staff.map((s) => [s.id, s]));
    if (user) map.set(user.id, user);
    return (id) => map.get(id) ?? null;
  }, [staff, user]);

  const leaders = useMemo(() => bySeller(sales).slice(0, 4), [sales]);

  async function restock(id, name) {
    await adjustQty(id, 5);
    toast.success(`Restocked 5 × ${name}`);
  }

  if (loading && items.length === 0) {
    return (
      <div className="loading-center">
        <Spinner size="lg" />
      </div>
    );
  }

  const revenueTrend = percentChange(stats.today.revenue, stats.yesterday.revenue);
  const todayProfit = profit(stats.today);

  return (
    <>
      <PageHead
        title="Overview"
        subtitle={`${activeShop?.name ?? 'Your shop'} · a live read of today`}
        actions={
          <>
            <Link className="btn btn--outline" to={ROUTES.admin.sales}>
              <Icon name="receipt" size={16} />
              All sales
            </Link>
            <Link className="btn btn--primary" to={ROUTES.admin.inventory}>
              <Icon name="plus" size={16} />
              Add stock
            </Link>
          </>
        }
      />

      <div className="grid-stats section">
        <StatCard
          label="Today's revenue"
          value={formatMoney(stats.today.revenue)}
          icon="wallet"
          trend={revenueTrend}
          foot="vs yesterday"
        />
        <StatCard
          label="Profit today"
          value={formatMoney(todayProfit)}
          icon="trending-up"
          foot={`${formatNumber(stats.today.units)} items sold`}
        />
        <StatCard
          label="This week"
          value={formatMoney(stats.week.revenue, { compact: true })}
          icon="chart"
          foot={`${formatNumber(stats.week.orders)} sales`}
        />
        <StatCard
          label="Low on stock"
          value={formatNumber(lowStock.length)}
          icon="alert"
          variant={lowStock.length > 0 ? 'warning' : 'brand'}
          foot={`${items.length} items tracked`}
        />
      </div>

      <div className="grid-2 section">
        <Card>
          <CardHeader
            title="Revenue — last 7 days"
            subtitle="Every bar is one trading day"
          />
          <div className="card__body">
            <div className="chart">
              {series.map((day, i) => (
                <div className="chart__col" key={day.ts}>
                  <div className="chart__plot">
                    <div
                      className={`chart__bar ${
                        i === series.length - 1 ? 'is-current' : ''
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
          <CardHeader title="Best sellers" subtitle="By units, this week" />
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
              <EmptyState icon="box" title="No sales yet" text="Units sold will rank here." />
            )}
          </div>
        </Card>
      </div>

      <div className="grid-3 section">
        <Card>
          <CardHeader
            title="Low stock"
            subtitle={`At or below ${SETTINGS.lowStockThreshold} left`}
          />
          <div className="card__body">
            {lowStock.length ? (
              <div className="row-list">
                {lowStock.slice(0, 5).map((item) => (
                  <div className="row-item" key={item.id}>
                    <span className="ledger__thumb">
                      <ProductImage item={item} iconSize={16} />
                    </span>
                    <div className="row-item__main">
                      <div className="row-item__title">{item.name}</div>
                      <div className="row-item__sub">{formatMoney(item.price)}</div>
                    </div>
                    <div className="row-item__end">
                      {item.qty === 0 ? (
                        <Badge variant="danger">Out of stock</Badge>
                      ) : (
                        <Badge variant="warning">{item.qty} left</Badge>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      icon="plus"
                      onClick={() => restock(item.id, item.name)}
                      aria-label={`Restock ${item.name}`}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon="check-circle"
                title="Stock looks healthy"
                text="Nothing is running low right now."
              />
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title="Top sellers" subtitle="This week" />
          <div className="card__body">
            {leaders.length ? (
              <div className="row-list">
                {leaders.map((seller) => (
                  <div className="row-item" key={seller.sellerId}>
                    <Avatar
                      user={sellerUser(seller.sellerId)}
                      name={sellerName(seller.sellerId)}
                      size="sm"
                    />
                    <div className="row-item__main">
                      <div className="row-item__title">
                        {sellerName(seller.sellerId)}
                      </div>
                      <div className="row-item__sub">
                        {formatNumber(seller.qty)} items ·{' '}
                        {formatNumber(seller.orders)} sales
                      </div>
                    </div>
                    <div className="row-item__end sale-amount">
                      {formatMoney(seller.revenue, { compact: true })}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState icon="users" title="No sellers yet" />
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title="Recent activity" subtitle="Stock & sales alerts" />
          <div className="card__body">
            {activity.length ? (
              <div className="timeline">
                {activity.slice(0, 6).map((entry) => (
                  <div className="timeline__item" key={entry.id}>
                    <span
                      className={`timeline__dot timeline__dot--${entry.type}`}
                    >
                      <Icon name={ACTIVITY_ICON[entry.type] ?? 'bell'} />
                    </span>
                    <div className="grow">
                      <div className="timeline__text">{entry.text}</div>
                      <div className="timeline__time">
                        {relativeDay(entry.ts)} · {formatTime(entry.ts)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState icon="bell" title="Quiet for now" text="Activity will appear here." />
            )}
          </div>
        </Card>
      </div>
    </>
  );
}
