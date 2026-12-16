import { useMemo, useState } from 'react';
import { useShop } from '../../context/ShopContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { bySeller, percentChange, profit, seriesByDay, summarize } from '../../lib/analytics.js';
import { formatMoney, formatNumber } from '../../lib/format.js';
import PageHead from '../../components/PageHead.jsx';
import SalesTable from '../../components/SalesTable.jsx';
import Card, { CardHeader } from '../../components/ui/Card.jsx';
import StatCard from '../../components/ui/StatCard.jsx';
import Segmented from '../../components/ui/Segmented.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import Icon from '../../components/ui/Icon.jsx';

const RANGE_OPTIONS = [
  { value: 1, label: 'Today' },
  { value: 7, label: '7 days' },
  { value: 30, label: '30 days' },
];

/** Midnight, `days - 1` days ago (so days = 1 is today). */
function startOfDaysAgo(days) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime() - (days - 1) * 86_400_000;
}

function sellerName(sales, sellerId) {
  return sales.find((s) => s.sellerId === sellerId)?.sellerName ?? 'Team member';
}

function margin(revenue, grossProfit) {
  if (!revenue) return '0%';
  return `${Math.round((grossProfit / revenue) * 100)}%`;
}

export default function AdminSales() {
  const { sales, loading } = useShop();
  const toast = useToast();
  const [range, setRange] = useState(7);

  const inRange = useMemo(
    () => sales.filter((s) => s.ts >= startOfDaysAgo(range)),
    [sales, range],
  );
  const previous = useMemo(
    () =>
      sales.filter((s) => {
        const from = startOfDaysAgo(range + range);
        const to = startOfDaysAgo(range);
        return s.ts >= from && s.ts < to;
      }),
    [sales, range],
  );

  const summary = useMemo(() => summarize(inRange), [inRange]);
  const grossProfit = profit(summary);
  const revenueTrend = percentChange(summary.revenue, summarize(previous).revenue);

  const series = useMemo(() => seriesByDay(sales, 7), [sales]);
  const maxRevenue = Math.max(...series.map((d) => d.revenue), 1);

  const sellers = useMemo(() => bySeller(inRange), [inRange]);
  const maxSeller = Math.max(...sellers.map((s) => s.revenue), 1);

  function exportCsv() {
    toast.info('CSV export arrives with the real API — this is the preview build.');
  }

  return (
    <>
      <PageHead
        title="Sales"
        subtitle="Every receipt recorded across the shop"
        actions={
          <>
            <Segmented
              options={RANGE_OPTIONS}
              value={range}
              onChange={setRange}
              ariaLabel="Sales range"
            />
            <button type="button" className="btn btn--outline" onClick={exportCsv}>
              <Icon name="download" size={16} />
              Export
            </button>
          </>
        }
      />

      <div className="grid-stats section">
        <StatCard
          label="Revenue"
          value={formatMoney(summary.revenue)}
          icon="wallet"
          trend={revenueTrend}
          foot="vs previous period"
        />
        <StatCard
          label="Profit"
          value={formatMoney(grossProfit)}
          icon="trending-up"
          foot={`${margin(summary.revenue, grossProfit)} margin`}
        />
        <StatCard
          label="Items sold"
          value={formatNumber(summary.units)}
          icon="box"
          foot={`${formatNumber(summary.orders)} sales`}
        />
        <StatCard
          label="Average sale"
          value={formatMoney(summary.orders ? summary.revenue / summary.orders : 0)}
          icon="receipt"
          foot="per transaction"
        />
      </div>

      <div className="grid-2 section">
        <Card>
          <CardHeader
            title="Revenue — last 7 days"
            subtitle="Hover a bar for the day's total"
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
          <CardHeader title="Sales by seller" subtitle="For the selected range" />
          <div className="card__body">
            {sellers.length ? (
              <div className="bar-list">
                {sellers.map((seller) => (
                  <div className="bar-item" key={seller.sellerId}>
                    <span className="bar-item__label">
                      {sellerName(inRange, seller.sellerId)}
                    </span>
                    <span className="bar-item__value">
                      {formatMoney(seller.revenue, { compact: true })}
                    </span>
                    <div className="bar-item__track">
                      <div
                        className="bar-item__fill"
                        style={{ width: `${(seller.revenue / maxSeller) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState icon="users" title="No sales in this range" />
            )}
          </div>
        </Card>
      </div>

      <div className="section">
        {inRange.length ? (
          <SalesTable rows={inRange} />
        ) : loading ? (
          <EmptyState icon="receipt" title="Loading sales…" />
        ) : (
          <EmptyState
            icon="receipt"
            title="No sales in this range"
            text="Once the team records a sale it will appear here."
          />
        )}
      </div>

      <p className="muted tiny">
        Showing the last {range === 1 ? 'day' : `${range} days`} for this shop.
      </p>
    </>
  );
}
