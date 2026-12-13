
import { NavLink } from 'react-router-dom'
import { ChevronRight, ShieldCheck, LogOut } from 'lucide-react'
import { NAV_SECTIONS } from '../../config/navigation.js'
import { useAppData } from '../../context/appDataContext.js'
import Avatar from '../ui/Avatar.jsx'
import BrandMark from '../ui/BrandMark.jsx'

export default function Sidebar({ open, onClose }) {
  const { isDemo } = useAppData()

  let user = {}
  try {
    user = JSON.parse(localStorage.getItem('vyora_user') || '{}')
  } catch {
    user = {}
  }

  function handleLogout() {
    if (!window.confirm('Are you sure you want to log out of VYORA?')) return

    localStorage.removeItem('vyora_token')
    localStorage.removeItem('vyora_user')
    window.location.replace('/')
  }

  return (
    <>
      <button
        type="button"
        className={`nav-scrim ${open ? 'is-open' : ''}`.trim()}
        aria-label="Close navigation"
        tabIndex={open ? 0 : -1}
        onClick={onClose}
      />

      <aside className={`sidebar ${open ? 'is-open' : ''}`.trim()}>
        <div className="sidebar-brand">
          <BrandMark />
          <div className="brand-text">
            <span className="brand-name">Vyora</span>
            <span className="brand-tagline">Smart business, simplified.</span>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {NAV_SECTIONS.map((section) => (
            <div className="nav-section" key={section.title}>
              <p className="nav-section-title">{section.title}</p>
              <div className="nav-list">
                {section.items.map((item) => {
                  const Icon = item.icon
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `nav-link ${isActive ? 'is-active' : ''}`.trim()
                      }
                    >
                      <Icon aria-hidden="true" />
                      <span>{item.label}</span>
                      <ChevronRight className="nav-arrow" aria-hidden="true" />
                    </NavLink>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-shop">
            <Avatar name={user.name || 'Account'} />
            <div className="sidebar-shop-text">
              <span className="sidebar-shop-name">
                {user.businessName || 'Your Business'}
              </span>
              <span className="sidebar-shop-area">
                {user.email || 'Business account'}
              </span>
            </div>
          </div>

          <p className="sidebar-note">
            <ShieldCheck aria-hidden="true" />
            {isDemo ? 'Demo data unavailable' : 'Connected to your shop data'}
          </p>

          <button
            type="button"
            onClick={handleLogout}
            className="nav-link"
            style={{
              width: '100%',
              marginTop: 14,
              border: '1px solid #eadffb',
              background: 'transparent',
              color: '#dc4545',
              cursor: 'pointer',
              font: 'inherit',
              textAlign: 'left'
            }}
          >
            <LogOut aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  )
}
