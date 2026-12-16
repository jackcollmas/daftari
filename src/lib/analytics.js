import { lastNDays, startOfDay } from './format.js';

const DAY_MS = 86_400_000;

/** Roll a list of sales into headline numbers. */
export function summarize(sales = []) {
  return sales.reduce(
    (acc, s) => {
      acc.revenue += s.unitPrice * s.qty;
      acc.cost += s.unitCost * s.qty;
      acc.units += s.qty;
      acc.orders += 1;
      return acc;
    },
    { revenue: 0, cost: 0, units: 0, orders: 0 },
  );
}

export function profit(summary) {
  return summary.revenue - summary.cost;
}

/** Sales within a single day (0 = today, 1 = yesterday …). */
export function withinDay(sales, offset = 0) {
  const start = startOfDay(Date.now() - offset * DAY_MS);
  const end = start + DAY_MS;
  return sales.filter((s) => s.ts >= start && s.ts < end);
}

export function salesSince(sales, days) {
  const start = startOfDay(Date.now() - (days - 1) * DAY_MS);
  return sales.filter((s) => s.ts >= start);
}

/** Revenue + units bucketed per day for the last `days` days. */
export function seriesByDay(sales, days = 7) {
  const buckets = lastNDays(days).map((d) => ({ ...d, revenue: 0, units: 0 }));
  const index = new Map(buckets.map((b, i) => [b.ts, i]));
  for (const s of sales) {
    const i = index.get(startOfDay(s.ts));
    if (i != null) {
      buckets[i].revenue += s.unitPrice * s.qty;
      buckets[i].units += s.qty;
    }
  }
  return buckets;
}

/** Best-selling items by units. */
export function topItems(sales, n = 5) {
  const map = new Map();
  for (const s of sales) {
    const entry = map.get(s.name) ?? { name: s.name, qty: 0, revenue: 0 };
    entry.qty += s.qty;
    entry.revenue += s.unitPrice * s.qty;
    map.set(s.name, entry);
  }
  return [...map.values()].sort((a, b) => b.qty - a.qty).slice(0, n);
}

/** Per-seller totals, ranked by revenue. */
export function bySeller(sales) {
  const map = new Map();
  for (const s of sales) {
    const entry = map.get(s.sellerId) ?? { sellerId: s.sellerId, qty: 0, revenue: 0, orders: 0 };
    entry.qty += s.qty;
    entry.revenue += s.unitPrice * s.qty;
    entry.orders += 1;
    map.set(s.sellerId, entry);
  }
  return [...map.values()].sort((a, b) => b.revenue - a.revenue);
}

/** Percentage change, guarded against divide-by-zero. */
export function percentChange(current, previous) {
  if (!previous) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}
