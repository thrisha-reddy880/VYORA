import { Loader2 } from 'lucide-react'

export function LoadingLabel({ label = 'Loading…' }) {
  return (
    <p className="loading-label">
      <Loader2 className="spin" aria-hidden="true" />
      {label}
    </p>
  )
}

/** Grey placeholder rows that match the table rhythm. */
export function TableSkeleton({ rows = 5, columns = 4 }) {
  return (
    <div aria-hidden="true">
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div
          className="skeleton-row"
          key={`row-${rowIndex}`}
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: columns }).map((_, columnIndex) => (
            <span
              className="skeleton skeleton-line"
              key={`cell-${rowIndex}-${columnIndex}`}
              style={{ width: columnIndex === 0 ? '85%' : '60%' }}
            />
          ))}
        </div>
      ))}
    </div>
  )
}

export function StatSkeleton({ count = 4 }) {
  return (
    <div className="stat-grid" aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <div className="skeleton skeleton-card" key={`stat-${index}`} />
      ))}
    </div>
  )
}

export default function LoadingState({ label = 'Loading…', rows = 5, columns = 4 }) {
  return (
    <div className="loading-state" role="status" aria-live="polite">
      <LoadingLabel label={label} />
      <TableSkeleton rows={rows} columns={columns} />
    </div>
  )
}
