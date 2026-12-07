// Searches the system activity log with user, action, and pagination filters.
import { useCallback, useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getAdminActivities, getAdminUsers } from '../../api/adminApi'
import Alert from '../../components/ui/Alert'
import Card from '../../components/ui/Card'
import DataTable from '../../components/ui/DataTable'
import Input from '../../components/ui/Input'
import Pagination from '../../components/ui/Pagination'
import Select from '../../components/ui/Select'
import { formatRelativeDate, getErrorMessage } from '../../utils/format'

const actions = [
  'handover_created', 'handover_updated', 'handover_submitted', 'handover_accepted', 'handover_rejected',
  'handover_completed', 'handover_deleted', 'task_created', 'task_updated', 'task_deleted',
  'document_uploaded', 'document_updated', 'document_deleted', 'user_registered', 'user_created',
  'user_deleted', 'user_logged_in', 'user_logged_out', 'user_updated', 'password_changed',
  'organization_created', 'organization_updated', 'role_changed',
]

export default function AdminActivity() {
  const [result, setResult] = useState({ data: [], pagination: { page: 1, pages: 0, total: 0 } })
  const [users, setUsers] = useState([])
  const [page, setPage] = useState(1)
  const [user, setUser] = useState('')
  const [action, setAction] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [activityResponse, userResponse] = await Promise.all([
        getAdminActivities({ page, limit: 20, ...(user ? { user } : {}), ...(action ? { action } : {}) }),
        getAdminUsers({ page: 1, limit: 50, ...(search.trim() ? { search: search.trim() } : {}) }),
      ])
      setResult(activityResponse)
      setUsers(userResponse.data)
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not load the activity log.'))
    } finally {
      setLoading(false)
    }
  }, [page, user, action, search])

  useEffect(() => { const timer = window.setTimeout(load, 200); return () => window.clearTimeout(timer) }, [load])
  const columns = [
    { key: 'createdAt', label: 'When', render: (item) => <span className="whitespace-nowrap text-xs text-slate-500">{formatRelativeDate(item.createdAt)}</span> },
    { key: 'user', label: 'User', render: (item) => <div><p className="font-medium text-slate-800">{item.user?.name || 'Unknown user'}</p><p className="text-xs text-slate-500">{item.user?.email || ''}</p></div> },
    { key: 'action', label: 'Action', render: (item) => <span className="rounded bg-slate-100 px-2 py-1 text-xs text-slate-600">{item.action}</span> },
    { key: 'description', label: 'Details', render: (item) => <div><p className="max-w-lg text-sm text-slate-700">{item.description}</p>{item.handover?._id && <Link to={`/handovers/${item.handover._id}`} className="mt-1 inline-block text-xs font-medium text-primary-700">{item.handover.title || 'Open handover'}</Link>}</div> },
  ]

  return (
    <div className="space-y-5">
      <header><p className="text-sm text-slate-500">A searchable record of important system changes.</p><h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">Activity log</h1></header>
      <Card className="p-0">
        <div className="grid gap-3 p-4 md:grid-cols-[1fr_220px_220px]">
          <div className="relative"><Search size={16} className="absolute left-3 top-[38px] text-slate-400" /><Input label="Find user" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} placeholder="Search name or email" className="pl-9" /></div>
          <Select label="User" value={user} onChange={(event) => { setUser(event.target.value); setPage(1) }}><option value="">All users</option>{users.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}</Select>
          <Select label="Action" value={action} onChange={(event) => { setAction(event.target.value); setPage(1) }}><option value="">All actions</option>{actions.map((item) => <option key={item} value={item}>{item.replaceAll('_', ' ')}</option>)}</Select>
        </div>
        {error && <div className="px-4 pb-4"><Alert variant="error">{error}<button type="button" onClick={load} className="ml-2 underline">Try again</button></Alert></div>}
        <DataTable columns={columns} rows={result.data} loading={loading} error={error} onRetry={load} emptyTitle="No activity found" />
        <Pagination page={result.pagination.page || page} pages={result.pagination.pages} total={result.pagination.total} onChange={setPage} />
      </Card>
    </div>
  )
}
