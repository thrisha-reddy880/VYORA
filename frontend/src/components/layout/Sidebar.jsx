import { NavLink } from 'react-router-dom'
import { ChevronRight, ShieldCheck } from 'lucide-react'
import { NAV_SECTIONS } from '../../config/navigation.js'
import { useAppData } from '../../context/appDataContext.js'
import { DEMO_BUSINESS } from '../../data/demoData.js'
import Avatar from '../ui/Avatar.jsx'
import BrandMark from '../ui/BrandMark.jsx'

export default function Sidebar({ open, onClose }) {
  const { isDemo } = useAppData()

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
            <Avatar name={DEMO_BUSINESS.owner} />
            <div className="sidebar-shop-text">
              <span className="sidebar-shop-name">{DEMO_BUSINESS.name}</span>
              <span className="sidebar-shop-area">{DEMO_BUSINESS.area}</span>
            </div>
          </div>
          <p className="sidebar-note">
            <ShieldCheck aria-hidden="true" />
            {isDemo ? 'Demo data · not your shop records' : 'Connected to your shop data'}
          </p>
        </div>
      </aside>
    </>
  )
}
