import { Link } from 'react-router-dom'
import { Home } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="not-found">
      <p className="not-found-code">404</p>
      <h1 className="page-title">This page is not here</h1>
      <p className="page-subtitle">
        The link may be old, or the page may have moved. Let&apos;s get you back to your dashboard.
      </p>
      <Link to="/" className="btn btn-primary">
        <Home aria-hidden="true" />
        Back to dashboard
      </Link>
    </div>
  )
}
