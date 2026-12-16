import Icon from './Icon.jsx';
import Trend from './Trend.jsx';

/**
 * variant: 'brand' | 'warning' | 'danger' | 'gold'
 */
export default function StatCard({
  label,
  value,
  icon,
  variant = 'brand',
  trend,
  foot,
}) {
  return (
    <div
      className={`stat-card ${
        variant && variant !== 'brand' ? `stat-card--${variant}` : ''
      }`.trim()}
    >
      <div className="stat-card__top">
        <span className="stat-card__label">{label}</span>
        {icon ? (
          <span className="stat-card__icon">
            <Icon name={icon} size={17} />
          </span>
        ) : null}
      </div>
      <div className="stat-card__value">{value}</div>
      {foot != null || trend != null ? (
        <div className="stat-card__foot">
          {trend != null ? <Trend value={trend} /> : null}
          {foot ? <span>{foot}</span> : null}
        </div>
      ) : null}
    </div>
  );
}
