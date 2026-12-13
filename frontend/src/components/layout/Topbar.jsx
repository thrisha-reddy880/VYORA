import { Link, useLocation } from 'react-router-dom'
import { Bell, CalendarDays, Menu } from 'lucide-react'
import { findNavItem } from '../../config/navigation.js'
import { useAppData } from '../../context/appDataContext.js'
import { DEMO_BUSINESS } from '../../data/demoData.js'
import { formatDate, todayISO } from '../../utils/date.js'
import { getLowStockProducts } from '../../utils/metrics.js'
import Avatar from '../ui/Avatar.jsx'
import Badge from '../ui/Badge.jsx'

export default function Topbar({ onMenuClick }) {
  const { pathname } = useLocation()
  const { isDemo, products } = useAppData()
  const current = findNavItem(pathname)
  const lowStockCount = getLowStockProducts(products).length

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="icon-btn menu-btn"
          onClick={onMenuClick}
          aria-label="Open navigation"
        >
          <Menu aria-hidden="true" />
        </button>
        <div className="topbar-titles">
          <span className="topbar-title">{current?.label ?? 'VYORA'}</span>
          <span className="topbar-subtitle">
            {current?.subtitle ?? 'Smart business, simplified.'}
          </span>
        </div>
      </div>

      <div className="topbar-right">
        {isDemo ? (
          <Badge tone="brand" className="topbar-badge">
            Demo data
          </Badge>
        ) : (
          <Badge tone="success" className="topbar-badge">
            Live data
          </Badge>
        )}
        <span className="topbar-chip">
          <CalendarDays aria-hidden="true" />
          {formatDate(todayISO())}
        </span>
        <Link
          to="/inventory"
          className="icon-btn"
          aria-label={
            lowStockCount
              ? `${lowStockCount} products low on stock`
              : 'No low-stock alerts'
          }
          title="Low-stock alerts"
        >
          <Bell aria-hidden="true" />
          {lowStockCount ? <span className="dot" /> : null}
        </Link>
        <div className="topbar-user">
          <Avatar name={DEMO_BUSINESS.owner} />
          <div className="topbar-user-text">
            <span className="topbar-user-name">{DEMO_BUSINESS.owner}</span>
            <span className="topbar-user-role">Shop owner</span>
          </div>
        </div>
      </div>
    </header>
  )
}
