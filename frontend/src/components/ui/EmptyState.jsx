/** Friendly placeholder shown when a list, table or filter has no rows. */
export default function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="empty-state">
      {Icon ? (
        <span className="empty-icon">
          <Icon aria-hidden="true" />
        </span>
      ) : null}
      <p className="empty-title">{title}</p>
      {message ? <p className="empty-text">{message}</p> : null}
      {action}
    </div>
  )
}
