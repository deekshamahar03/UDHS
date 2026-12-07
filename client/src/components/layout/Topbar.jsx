// Shows the current section title, mobile navigation toggle, and account controls.
import { Menu } from 'lucide-react'
import NotificationBell from './NotificationBell'
import UserMenu from './UserMenu'

const titles = [
  ['/admin/users', 'Users'],
  ['/admin/handovers', 'All Handovers'],
  ['/admin/activity', 'Activity'],
  ['/admin', 'Admin overview'],
  ['/dashboard', 'Dashboard'],
  ['/handovers', 'Handovers'],
  ['/tasks', 'My Tasks'],
  ['/knowledge', 'Knowledge Base'],
  ['/notifications', 'Notifications'],
  ['/profile', 'Profile'],
]

export default function Topbar({ pathname, onMenuClick }) {
  const title = titles.find(([path]) => pathname === path || (path !== '/dashboard' && path !== '/admin' && pathname.startsWith(`${path}/`)))?.[1] || 'Workspace'
  return (
    <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur md:px-6">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onMenuClick} className="grid h-10 w-10 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 md:hidden" aria-label="Open navigation">
          <Menu size={20} />
        </button>
        <h1 className="text-lg font-semibold text-slate-900">{title}</h1>
      </div>
      <div className="flex items-center gap-1">
        <NotificationBell />
        <UserMenu />
      </div>
    </header>
  )
}
