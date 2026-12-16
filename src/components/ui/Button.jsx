import Icon from './Icon.jsx';
import Spinner from './Spinner.jsx';

export default function Button({
  variant = 'outline',
  size = 'md',
  icon,
  iconRight,
  block = false,
  loading = false,
  className = '',
  children,
  disabled,
  ...rest
}) {
  const classes = [
    'btn',
    `btn--${variant}`,
    size !== 'md' ? `btn--${size}` : '',
    block ? 'btn--block' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button className={classes} disabled={disabled || loading} {...rest}>
      {loading ? (
        <Spinner size="sm" />
      ) : icon ? (
        <Icon name={icon} size={16} />
      ) : null}
      {children}
      {iconRight ? <Icon name={iconRight} size={16} /> : null}
    </button>
  );
}
