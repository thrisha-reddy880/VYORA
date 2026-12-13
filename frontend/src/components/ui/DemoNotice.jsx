import { Info, RotateCw } from 'lucide-react'
import { API_BASE_URL } from '../../api/client.js'
import Button from './Button.jsx'

/**
 * Says, in plain words, that the numbers on screen are samples. This is the
 * only place the app admits to demo data — it never claims the API is down when
 * it is not, and never hides the fact when it is.
 */
export default function DemoNotice({ isDemo, connectionError, onRetry, loading }) {
  if (!isDemo) return null

  return (
    <div className="demo-notice" role="status">
      <span className="demo-notice-icon">
        <Info aria-hidden="true" />
      </span>
      <div className="demo-notice-body">
        <p className="demo-notice-title">Demo data — sample records, not your shop</p>
        <p className="demo-notice-text" title={connectionError || undefined}>
          These numbers are realistic examples so you can explore VYORA. Live data appears once
          the API at <code>{API_BASE_URL}</code> is connected.
        </p>
      </div>
      {onRetry ? (
        <Button variant="outline" size="sm" icon={RotateCw} onClick={onRetry} disabled={loading}>
          Try again
        </Button>
      ) : null}
    </div>
  )
}
