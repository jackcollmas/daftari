export default function Spinner({ size = 'sm', className = '' }) {
  const cls = ['spinner', size === 'lg' ? 'spinner--lg' : '', className]
    .filter(Boolean)
    .join(' ');
  return <span className={cls} role="status" aria-label="Loading" />;
}
