import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useAppData } from '../../context/appDataContext.js'
import DemoNotice from '../ui/DemoNotice.jsx'
import Sidebar from './Sidebar.jsx'
import Topbar from './Topbar.jsx'

export default function AppLayout() {
  const { pathname } = useLocation()
  const [navPath, setNavPath] = useState(null)
  const { isDemo, connectionError, isLoading, reload } = useAppData()

  // The mobile drawer belongs to the page it was opened on, so navigating
  // closes it without an effect that writes state.
  const navOpen = navPath !== null && navPath === pathname

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  return (
    <div className="app-shell">
      <Sidebar open={navOpen} onClose={() => setNavPath(null)} />
      <div className="app-main">
        <Topbar onMenuClick={() => setNavPath(pathname)} />
        <main className="app-content">
          <DemoNotice
            isDemo={isDemo}
            connectionError={connectionError}
            onRetry={reload}
            loading={isLoading}
          />
          <Outlet />
        </main>
      </div>
    </div>
  )
}
