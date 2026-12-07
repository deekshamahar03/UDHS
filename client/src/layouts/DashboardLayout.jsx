// Provides the responsive authenticated workspace shell.
import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/layout/Topbar'

export default function DashboardLayout() {
  const { user } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  return (
    <div className="min-h-screen bg-canvas md:flex">
      <Sidebar user={user} open={menuOpen} onNavigate={() => setMenuOpen(false)} />
      <div className="min-w-0 flex-1">
        <Topbar pathname={location.pathname} onMenuClick={() => setMenuOpen(true)} />
        <main className="mx-auto w-full max-w-content p-4 md:p-6 lg:p-8">
          <div className="page-enter"><Outlet /></div>
        </main>
      </div>
    </div>
  )
}
