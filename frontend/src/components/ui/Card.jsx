/**
 * Card surface + header. Used by every page so spacing and typography stay
 * consistent across the app.
 */
export function Card({ className = '', children, ...rest }) {
  return (
    <section className={`card ${className}`.trim()} {...rest}>
      {children}
    </section>
  )
}

export function CardHeader({ title, subtitle, icon: Icon, action, titleId }) {
  return (
    <header className="card-head">
      <div className="card-head-text">
        <h2 className="card-title" id={titleId}>
          {Icon ? <Icon aria-hidden="true" /> : null}
          <span>{title}</span>
        </h2>
        {subtitle ? <p className="card-subtitle">{subtitle}</p> : null}
      </div>
      {action ? <div className="card-action">{action}</div> : null}
    </header>
  )
}

export default Card
