import Icon from './Icon.jsx';

export default function Trend({ value }) {
  if (value == null || Number.isNaN(value)) return null;
  const up = value >= 0;
  return (
    <span className={`trend ${up ? 'trend--up' : 'trend--down'}`}>
      <Icon name={up ? 'trending-up' : 'trending-down'} size={13} />
      {Math.abs(value)}%
    </span>
  );
}
