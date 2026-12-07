// Provides role-aware navigation for desktop, tablet, and mobile layouts.
import { NavLink } from 'react-router-dom'
import {
  Activity,
  ArrowRightLeft,
  BookOpen,
  CheckSquare,
  LayoutDashboard,
  Users,
  Bell,
  UserRound,
} from 'lucide-react'

const userItems = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Handovers', to: '/handovers', icon: ArrowRightLeft },
  { label: 'My Tasks', to: '/tasks', icon: CheckSquare },
  { label: 'Knowledge Base', to: '/knowledge', icon: BookOpen },
  { label: 'Notifications', to: '/notifications', icon: Bell },
  { label: 'Profile', to: '/profile', icon: UserRound },
]
const adminItems = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard },
  { label: 'Users', to: '/admin/users', icon: Users },
  { label: 'All Handovers', to: '/admin/handovers', icon: ArrowRightLeft },
  { label: 'Activity', to: '/admin/activity', icon: Activity },
]

export default function Sidebar({ user, open, onNavigate }) {
  const items = user?.role === 'admin' ? [...userItems, ...adminItems] : userItems
  return (
    <>
      {open && <button className="fixed inset-0 z-30 bg-slate-950/40 md:hidden" onClick={onNavigate} aria-label="Close navigation" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col border-r border-slate-200 bg-white transition-transform duration-200 md:static md:z-auto md:w-16 md:translate-x-0 lg:w-[260px] ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <NavLink to="/dashboard" onClick={onNavigate} className="flex h-[72px] items-center gap-3 border-b border-slate-100 px-6 md:justify-center md:px-0 lg:justify-start lg:px-6">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary-600 text-lg font-bold text-white">U</span>
          <span className="leading-tight md:hidden lg:block">
            <span className="block text-sm font-bold tracking-tight text-slate-900">UDHS</span>
            <span className="text-xs text-slate-500">Handover workspace</span>
          </span>
        </NavLink>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5 md:px-2 lg:px-3" aria-label="Main navigation">
          {items.map(({ label, to, icon: Icon }, index) => {
            const isAdminSection = user?.role === 'admin' && index === userItems.length
            return (
              <div key={to}>
                {isAdminSection && <p className="mb-2 mt-6 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 md:sr-only lg:not-sr-only">Administration</p>}
                <NavLink
                  to={to}
                  end={to === '/dashboard' || to === '/admin'}
                  onClick={onNavigate}
                  title={label}
                  className={({ isActive }) => `relative flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition md:justify-center md:px-0 lg:justify-start lg:px-3 ${isActive ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
                >
                  {({ isActive }) => (
                    <>
                      {isActive && <span className="absolute inset-y-2 left-0 w-0.5 rounded-r bg-primary-600" />}
                      <Icon size={18} aria-hidden="true" />
                      <span className="md:sr-only lg:not-sr-only">{label}</span>
                    </>
                  )}
                </NavLink>
              </div>
            )
          })}
        </nav>
        <div className="border-t border-slate-100 px-5 py-4 md:flex md:justify-center md:px-1 md:py-3 lg:block lg:px-5 lg:py-4">
          <span className="hidden h-8 w-8 place-items-center rounded-full bg-primary-100 text-xs font-semibold text-primary-700 md:grid lg:hidden" title={user?.name}>{user?.name?.slice(0, 1).toUpperCase()}</span>
          <p className="truncate text-sm font-medium text-slate-800 md:hidden lg:block">{user?.name}</p>
          <p className="truncate text-xs text-slate-500 md:hidden lg:block">{user?.organization?.name || user?.email}</p>
        </div>
      </aside>
    </>
  )
}
