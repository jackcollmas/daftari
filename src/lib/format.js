import { CURRENCY } from '../config/app.js';

/** Format an amount in the app currency, e.g. ₦685,000 */
export function formatMoney(amount, { compact = false } = {}) {
  const n = Number(amount) || 0;
  const abs = Math.abs(n);
  if (compact && abs >= 1_000_000) {
    const v = n / 1_000_000;
    return `${CURRENCY.symbol}${trimZero(v)}m`;
  }
  if (compact && abs >= 1_000) {
    const v = n / 1_000;
    return `${CURRENCY.symbol}${trimZero(v)}k`;
  }
  return `${CURRENCY.symbol}${n.toLocaleString(CURRENCY.locale)}`;
}

function trimZero(v) {
  return v % 1 === 0 ? v.toFixed(0) : v.toFixed(1);
}

export function formatNumber(n) {
  return (Number(n) || 0).toLocaleString(CURRENCY.locale);
}

export function formatPercent(n, digits = 0) {
  return `${(Number(n) || 0).toFixed(digits)}%`;
}

export function formatTime(ts) {
  return new Date(ts).toLocaleTimeString(CURRENCY.locale, {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDate(ts, opts = { day: 'numeric', month: 'short' }) {
  return new Date(ts).toLocaleDateString(CURRENCY.locale, opts);
}

export function formatDateTime(ts) {
  return `${formatDate(ts)} · ${formatTime(ts)}`;
}

export function startOfDay(ts = Date.now()) {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function isSameDay(a, b) {
  return startOfDay(a) === startOfDay(b);
}

/** "Today", "Yesterday", or a short date. */
export function relativeDay(ts) {
  if (isSameDay(ts, Date.now())) return 'Today';
  if (isSameDay(ts, Date.now() - 86_400_000)) return 'Yesterday';
  return formatDate(ts);
}

/** Initials for avatars, e.g. "Blessing Okoro" -> "BO". */
export function initials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/** Last N days as [{ ts, label, short }] oldest -> newest, incl. today. */
export function lastNDays(n = 7) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const ts = startOfDay(Date.now() - i * 86_400_000);
    out.push({
      ts,
      label: new Date(ts).toLocaleDateString(CURRENCY.locale, {
        weekday: 'short',
      }),
      short: new Date(ts).toLocaleDateString(CURRENCY.locale, {
        day: 'numeric',
        month: 'short',
      }),
    });
  }
  return out;
}
