import Icon from './Icon.jsx';

export default function EmptyState({ icon = 'box', title, text, action }) {
  return (
    <div className="empty">
      <span className="empty__icon">
        <Icon name={icon} size={24} />
      </span>
      {title ? <div className="empty__title">{title}</div> : null}
      {text ? <div className="empty__text">{text}</div> : null}
      {action}
    </div>
  );
}
