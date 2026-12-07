// Displays unread notification count and a small actionable inbox menu.
import { useCallback, useEffect, useState } from 'react'
import { Bell, Check, ChevronRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { getNotifications, getUnreadNotificationCount, markNotificationRead } from '../../api/notificationApi'
import Alert from '../ui/Alert'
import Spinner from '../ui/Spinner'

export default function NotificationBell() {
  const [count, setCount] = useState(0)
  const [items, setItems] = useState([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const refreshCount = useCallback(async () => {
    try {
      const response = await getUnreadNotificationCount()
      setCount(response.data.count)
      setError('')
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load notifications.')
    }
  }, [])

  useEffect(() => {
    refreshCount()
    const timer = window.setInterval(refreshCount, 30000)
    return () => window.clearInterval(timer)
  }, [refreshCount])

  const toggleMenu = async () => {
    const nextOpen = !open
    setOpen(nextOpen)
    if (!nextOpen) return
    setLoading(true)
    setError('')
    try {
      const response = await getNotifications({ limit: 5 })
      setItems(response.data)
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load notifications.')
    } finally {
      setLoading(false)
    }
  }

  const openNotification = async (item) => {
    try {
      if (!item.isRead) await markNotificationRead(item._id)
      setItems((current) => current.map((entry) => entry._id === item._id ? { ...entry, isRead: true } : entry))
      await refreshCount()
      setOpen(false)
      navigate(item.link || '/notifications')
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || 'Could not open this notification.')
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={toggleMenu}
        className="relative grid h-10 w-10 place-items-center rounded-lg text-slate-600 hover:bg-slate-100"
        aria-label={`Notifications${count ? `, ${count} unread` : ''}`}
        aria-expanded={open}
      >
        <Bell size={19} aria-hidden="true" />
        {count > 0 && <span className="absolute right-1 top-1 min-w-4 rounded-full bg-red-600 px-1 text-[10px] font-bold leading-4 text-white">{count > 99 ? '99+' : count}</span>}
      </button>
      {open && (
        <section className="absolute right-0 top-12 z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl" aria-label="Recent notifications">
          <header className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <h2 className="text-sm font-semibold text-slate-900">Notifications</h2>
            <button type="button" className="text-xs font-semibold text-primary-700 hover:text-primary-800" onClick={() => { setOpen(false); navigate('/notifications') }}>
              View all
            </button>
          </header>
          {error ? <div className="p-3"><Alert variant="error">{error}</Alert></div> : loading ? (
            <div className="flex justify-center p-6"><Spinner label="Loading notifications" /></div>
          ) : items.length ? (
            <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
              {items.map((item) => (
                <li key={item._id}>
                  <button type="button" onClick={() => openNotification(item)} className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-slate-50">
                    <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${item.isRead ? 'bg-slate-200' : 'bg-primary-600'}`} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-slate-800">{item.title}</span>
                      <span className="mt-0.5 line-clamp-2 block text-xs text-slate-500">{item.message}</span>
                    </span>
                    {item.isRead ? <Check size={15} className="mt-1 text-slate-300" /> : <ChevronRight size={15} className="mt-1 text-slate-400" />}
                  </button>
                </li>
              ))}
            </ul>
          ) : <p className="px-4 py-6 text-center text-sm text-slate-500">You are all caught up.</p>}
        </section>
      )}
    </div>
  )
}
