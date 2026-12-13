import { TrendingDown, TrendingUp } from 'lucide-react'

/**
 * Dashboard metric tile.
 * `trend` is `{ direction: 'up' | 'down', label: '+12.4%' }` and is optional.
 */
export default function StatCard({ label, value, icon: Icon, tone = 'brand', hint, trend }) {
  return (
    <article className="card stat-card">
      <div className="stat-card-top">
        <span className="stat-label">{label}</span>
        {Icon ? (
          <span className={`stat-icon stat-icon--${tone}`}>
            <Icon aria-hidden="true" />
          </span>
        ) : null}
      </div>
      <p className="stat-value">{value}</p>
      <div className="stat-hint">
        {trend ? (
          <span className={`trend trend--${trend.direction === 'down' ? 'down' : 'up'}`}>
            {trend.direction === 'down' ? (
              <TrendingDown aria-hidden="true" />
            ) : (
              <TrendingUp aria-hidden="true" />
            )}
            {trend.label}
          </span>
        ) : null}
        {hint ? <span>{hint}</span> : null}
      </div>
    </article>
  )
}
