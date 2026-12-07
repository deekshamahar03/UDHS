// Provides profile navigation and reliable sign-out behavior.
import { useState } from 'react'
import { ChevronDown, LogOut, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'

export default function UserMenu() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const initials = user?.name?.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'U'

  const signOut = async () => {
    try {
      await logout()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not record sign out. Your local session was still cleared.')
    }
    setOpen(false)
    navigate('/login', { replace: true })
  }

  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen((value) => !value)} className="flex min-h-10 items-center gap-2 rounded-lg px-2 hover:bg-slate-100" aria-expanded={open} aria-label="Open account menu">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-primary-100 text-xs font-bold text-primary-700">{initials}</span>
        <span className="hidden max-w-32 truncate text-sm font-medium text-slate-700 sm:block">{user?.name}</span>
        <ChevronDown size={15} className="text-slate-400" aria-hidden="true" />
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-50 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
          <button type="button" onClick={() => { setOpen(false); navigate('/profile') }} className="flex min-h-10 w-full items-center gap-2 rounded-lg px-3 text-left text-sm text-slate-700 hover:bg-slate-50">
            <UserRound size={16} aria-hidden="true" /> Profile
          </button>
          <button type="button" onClick={signOut} className="flex min-h-10 w-full items-center gap-2 rounded-lg px-3 text-left text-sm text-red-600 hover:bg-red-50">
            <LogOut size={16} aria-hidden="true" /> Sign out
          </button>
        </div>
      )}
    </div>
  )
}
