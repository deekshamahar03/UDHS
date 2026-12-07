// Shows the user's paginated inbox with read, read-all, and delete actions.
import { useCallback, useEffect, useState } from 'react'
import { Bell, Check, CheckCheck, Trash2 } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { deleteNotification, getNotifications, markAllNotificationsRead, markNotificationRead } from '../api/notificationApi'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import EmptyState from '../components/ui/EmptyState'
import Pagination from '../components/ui/Pagination'
import Spinner from '../components/ui/Spinner'
import { formatRelativeDate, getErrorMessage } from '../utils/format'

export default function Notifications() {
  const [result, setResult] = useState({ data: [], pagination: { page: 1, pages: 0, total: 0 } })
  const [page, setPage] = useState(1)
  const [unreadOnly, setUnreadOnly] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [working, setWorking] = useState(false)
  const navigate = useNavigate()

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await getNotifications({ page, limit: 10, ...(unreadOnly ? { unread: true } : {}) })
      setResult(response)
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not load notifications.'))
    } finally {
      setLoading(false)
    }
  }, [page, unreadOnly])

  useEffect(() => { load() }, [load])

  const markRead = async (item) => {
    if (!item.isRead) {
      try {
        await markNotificationRead(item._id)
        await load()
      } catch (requestError) {
        toast.error(getErrorMessage(requestError, 'Could not mark notification as read.'))
        return
      }
    }
    if (item.link) navigate(item.link)
  }

  const markAllRead = async () => {
    setWorking(true)
    try {
      await markAllNotificationsRead()
      toast.success('All notifications marked as read.')
      await load()
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, 'Could not update notifications.'))
    } finally {
      setWorking(false)
    }
  }

  const remove = async () => {
    if (!deleteTarget) return
    await deleteNotification(deleteTarget._id)
    toast.success('Notification deleted.')
    setDeleteTarget(null)
    await load()
  }

  const unreadCount = result.data.filter((item) => !item.isRead).length

  return (
    <div className="space-y-5">
      <header className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div><p className="text-sm text-slate-500">Updates about handovers and tasks you are involved in.</p><h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">Notifications</h1></div>
        <div className="flex flex-wrap gap-2"><Button variant={unreadOnly ? 'primary' : 'secondary'} size="sm" onClick={() => { setUnreadOnly((value) => !value); setPage(1) }}>{unreadOnly ? 'Showing unread' : 'Filter unread'}</Button><Button variant="secondary" size="sm" disabled={working || unreadCount === 0} loading={working} onClick={markAllRead}><CheckCheck size={15} /> Mark all read</Button></div>
      </header>
      <Card className="p-0">
        {error && <div className="p-4"><Alert variant="error">{error}<button type="button" className="ml-2 font-semibold underline" onClick={load}>Try again</button></Alert></div>}
        {loading ? <div className="flex justify-center py-12"><Spinner label="Loading notifications" /></div> : result.data.length ? (
          <ul className="divide-y divide-slate-100">
            {result.data.map((item) => (
              <li key={item._id} className={`flex items-start gap-3 px-4 py-4 sm:px-5 ${item.isRead ? '' : 'bg-primary-50/30'}`}>
                <span className={`mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full ${item.isRead ? 'bg-slate-100 text-slate-500' : 'bg-primary-100 text-primary-700'}`}><Bell size={16} aria-hidden="true" /></span>
                <button type="button" onClick={() => markRead(item)} className="min-w-0 flex-1 text-left">
                  <span className="flex flex-wrap items-center gap-2"><span className="text-sm font-semibold text-slate-900">{item.title}</span>{!item.isRead && <span className="h-2 w-2 rounded-full bg-primary-600" aria-label="Unread" />}</span>
                  <span className="mt-1 block text-sm leading-6 text-slate-600">{item.message}</span>
                  <span className="mt-1 block text-xs text-slate-400">{formatRelativeDate(item.createdAt)}{item.handover?.title ? ` · ${item.handover.title}` : ''}</span>
                </button>
                <div className="flex shrink-0 items-center gap-1">
                  {!item.isRead && <button type="button" onClick={async () => { try { await markNotificationRead(item._id); await load(); toast.success('Marked as read.') } catch (requestError) { toast.error(getErrorMessage(requestError)) } }} className="rounded-lg p-2 text-slate-400 hover:bg-emerald-50 hover:text-emerald-700" aria-label={`Mark ${item.title} as read`}><Check size={16} /></button>}
                  <button type="button" onClick={() => setDeleteTarget(item)} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label={`Delete ${item.title}`}><Trash2 size={16} /></button>
                </div>
              </li>
            ))}
          </ul>
        ) : <EmptyState title={unreadOnly ? 'No unread notifications' : 'You are all caught up'} description={unreadOnly ? 'There are no unread items in your inbox.' : 'Handover and task updates will appear here.'} action={<Link to="/dashboard" className="text-sm font-semibold text-primary-700">Back to dashboard</Link>} />}
        <Pagination page={result.pagination.page || page} pages={result.pagination.pages} total={result.pagination.total} onChange={setPage} />
      </Card>
      <ConfirmDialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} onConfirm={remove} title="Delete notification?" message={`“${deleteTarget?.title || ''}” will be removed from your inbox.`} />
    </div>
  )
}
