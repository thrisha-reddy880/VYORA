/**
 * Small status pill. `tone` maps to a soft background + readable text colour.
 */
export default function Badge({ tone = 'neutral', icon: Icon, className = '', children }) {
  return (
    <span className={`badge badge--${tone} ${className}`.trim()}>
      {Icon ? <Icon aria-hidden="true" /> : null}
      {children}
    </span>
  )
}
