export default function ProgressBar({ value, variant }) {
  const pct = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div className="progress">
      <div
        className={`progress__bar ${variant ? `progress__bar--${variant}` : ''}`.trim()}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
