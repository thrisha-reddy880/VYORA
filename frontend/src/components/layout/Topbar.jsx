
import { Link, useLocation } from 'react-router-dom'
import { Bell, CalendarDays, Menu, LogOut } from 'lucide-react'
import { findNavItem } from '../../config/navigation.js'
import { useAppData } from '../../context/appDataContext.js'
import { formatDate, todayISO } from '../../utils/date.js'
import { getLowStockProducts } from '../../utils/metrics.js'
import Avatar from '../ui/Avatar.jsx'
import Badge from '../ui/Badge.jsx'

export default function Topbar({ onMenuClick }) {
  const { pathname } = useLocation()
  const { isDemo, products } = useAppData()
  const current = findNavItem(pathname)
  const lowStockCount = getLowStockProducts(products).length

  let user = {}
  try {
    user = JSON.parse(localStorage.getItem('vyora_user') || '{}')
  } catch {
    user = {}
  }

  function handleLogout() {
    if (!window.confirm('Are you sure you want to logout?')) return

    localStorage.removeItem('vyora_token')
    localStorage.removeItem('vyora_user')
    window.location.replace('/')
  }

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
          <Badge tone="brand" className="topbar-badge">Demo data</Badge>
        ) : (
          <Badge tone="success" className="topbar-badge">Live data</Badge>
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
          <Avatar name={user.name || 'Account'} />
          <div className="topbar-user-text">
            <span className="topbar-user-name">
              {user.name || 'Account'}
            </span>
            <span className="topbar-user-role">
              {user.businessName || 'Shop owner'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          title="Logout from VYORA"
          aria-label="Logout"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 7,
            padding: '10px 14px',
            border: '1px solid #f0dada',
            borderRadius: 9,
            background: '#fff',
            color: '#dc4545',
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
            whiteSpace: 'nowrap'
          }}
        >
          <LogOut size={17} />
          Logout
        </button>
      </div>
    </header>
  )
}
