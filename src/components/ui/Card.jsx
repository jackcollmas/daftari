export default function Card({
  as: Tag = 'div',
  pad = false,
  className = '',
  children,
  ...rest
}) {
  return (
    <Tag className={`card ${pad ? 'card--pad' : ''} ${className}`.trim()} {...rest}>
      {children}
    </Tag>
  );
}

export function CardHeader({ title, subtitle, actions }) {
  return (
    <div className="card__head">
      <div>
        <div className="card__title">{title}</div>
        {subtitle ? <div className="card__subtitle">{subtitle}</div> : null}
      </div>
      {actions ? <div className="row gap-2">{actions}</div> : null}
    </div>
  );
}
