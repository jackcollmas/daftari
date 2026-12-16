import { useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useShop } from '../../context/ShopContext.jsx';
import { summarize } from '../../lib/analytics.js';
import { formatMoney, formatNumber } from '../../lib/format.js';
import PageHead from '../../components/PageHead.jsx';
import SalesTable from '../../components/SalesTable.jsx';
import StatCard from '../../components/ui/StatCard.jsx';
import Segmented from '../../components/ui/Segmented.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';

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

/** The sales girl's own receipts, filterable by range. */
export default function SalesHistory() {
  const { user } = useAuth();
  const { sales, loading } = useShop();
  const [range, setRange] = useState(7);

  const mine = useMemo(
    () =>
      sales.filter(
        (s) => s.sellerId === user?.id && s.ts >= startOfDaysAgo(range),
      ),
    [sales, user, range],
  );

  const summary = useMemo(() => summarize(mine), [mine]);

  return (
    <>
      <PageHead
        title="My sales"
        subtitle="Every receipt you've recorded"
        actions={
          <Segmented
            options={RANGE_OPTIONS}
            value={range}
            onChange={setRange}
            ariaLabel="Sales range"
          />
        }
      />

      <div className="grid-3 section">
        <StatCard
          label="Revenue"
          value={formatMoney(summary.revenue)}
          icon="wallet"
          foot={`${formatNumber(summary.orders)} sales`}
        />
        <StatCard
          label="Items sold"
          value={formatNumber(summary.units)}
          icon="box"
          foot="units"
        />
        <StatCard
          label="Average sale"
          value={formatMoney(
            summary.orders ? summary.revenue / summary.orders : 0,
          )}
          icon="receipt"
          foot="per customer"
        />
      </div>

      <div className="section">
        {mine.length ? (
          <SalesTable rows={mine} showSeller={false} />
        ) : loading ? (
          <EmptyState icon="receipt" title="Loading your sales…" />
        ) : (
          <EmptyState
            icon="receipt"
            title="No sales in this range"
            text="Record a sale and it will appear here."
          />
        )}
      </div>

      <p className="muted tiny">
        Showing the last {range === 1 ? 'day' : `${range} days`} for{' '}
        {user?.name ?? 'you'}.
      </p>
    </>
  );
}
