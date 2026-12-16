export default function Badge({
  variant = 'neutral',
  dot = false,
  className = '',
  children,
}) {
  return (
    <span className={`badge badge--${variant} ${className}`.trim()}>
      {dot ? <span className="badge__dot" /> : null}
      {children}
    </span>
  );
}
