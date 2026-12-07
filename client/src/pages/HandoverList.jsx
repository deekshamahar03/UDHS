// Lists accessible handovers with role, status, search, and pagination filters.
import { useCallback, useEffect, useState } from 'react'
import { ArrowRight, Plus, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getHandovers } from '../api/handoverApi'
import StatusBadge from '../components/handover/StatusBadge'
import Alert from '../components/ui/Alert'
import Card from '../components/ui/Card'
import DataTable from '../components/ui/DataTable'
import EmptyState from '../components/ui/EmptyState'
import Input from '../components/ui/Input'
import Pagination from '../components/ui/Pagination'
import ScoreRing from '../components/ui/ScoreRing'
import Select from '../components/ui/Select'
import Tabs from '../components/ui/Tabs'
import { formatDate } from '../utils/format'

const roleTabs = [
  { value: 'all', label: 'All handovers' },
  { value: 'outgoing', label: 'Outgoing' },
  { value: 'successor', label: 'Incoming' },
]

export default function HandoverList() {
  const [role, setRole] = useState('all')
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [result, setResult] = useState({ data: [], pagination: { page: 1, pages: 0, total: 0 } })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await getHandovers({
        role,
        page,
        limit: 10,
        ...(status ? { status } : {}),
        ...(search.trim() ? { search: search.trim() } : {}),
      })
      setResult(response)
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load handovers.')
    } finally {
      setLoading(false)
    }
  }, [page, role, search, status])

  useEffect(() => {
    const timer = window.setTimeout(load, 250)
    return () => window.clearTimeout(timer)
  }, [load])

  const columns = [
    {
      key: 'title',
      label: 'Handover',
      render: (handover) => (
        <div className="min-w-48">
          <Link to={`/handovers/${handover._id}`} className="font-semibold text-slate-800 hover:text-primary-700">{handover.title}</Link>
          <p className="mt-1 text-xs text-slate-500">{handover.organization?.name || handover.organizationName} · {handover.department}</p>
        </div>
      ),
    },
    { key: 'successor', label: 'Successor', render: (item) => item.successor?.user?.name || item.successor?.name || 'Not assigned' },
    { key: 'status', label: 'Status', render: (item) => <StatusBadge status={item.status} /> },
    { key: 'completenessScore', label: 'Completeness', render: (item) => <div className="flex items-center gap-2"><ScoreRing score={item.completenessScore} size={42} /><span className="text-xs text-slate-500">score</span></div> },
    { key: 'updatedAt', label: 'Updated', render: (item) => formatDate(item.updatedAt) },
  ]

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="text-sm text-slate-500">Create, track, and review team transitions.</p><h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">Handovers</h2></div>
        <Link to="/handovers/new" className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-primary-700"><Plus size={17} /> New handover</Link>
      </div>

      <Card className="p-0">
        <div className="border-b border-slate-100 px-4 pt-2 md:px-5">
          <Tabs tabs={roleTabs} active={role} onChange={(value) => { setRole(value); setPage(1) }} />
        </div>
        <div className="flex flex-col gap-3 p-4 md:flex-row md:items-end">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-[38px] text-slate-400" aria-hidden="true" />
            <Input label="Search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} placeholder="Search handovers" className="pl-9" />
          </div>
          <Select label="Status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1) }} className="md:w-48">
            <option value="">All statuses</option>
            {['draft', 'pending', 'accepted', 'rejected', 'completed'].map((value) => <option value={value} key={value}>{value[0].toUpperCase() + value.slice(1)}</option>)}
          </Select>
        </div>
        {error && <div className="px-4 pb-4"><Alert variant="error">{error}</Alert></div>}
        <div className="hidden md:block">
          <DataTable columns={columns} rows={result.data} loading={loading} error={error} onRetry={load} emptyTitle="No handovers found" emptyDescription="Try a different filter or create a new handover." />
        </div>
        <div className="space-y-3 px-4 pb-4 md:hidden">
          {loading ? <div className="py-8 text-center text-sm text-slate-500">Loading handovers…</div> : error ? <Alert variant="error">{error}<button type="button" className="ml-2 underline" onClick={load}>Try again</button></Alert> : result.data.length ? result.data.map((item) => (
            <Link key={item._id} to={`/handovers/${item._id}`} className="block rounded-xl border border-slate-200 p-4 hover:border-primary-200 hover:bg-primary-50/30">
              <div className="flex items-start justify-between gap-3"><span className="font-semibold text-slate-900">{item.title}</span><StatusBadge status={item.status} /></div>
              <p className="mt-1 text-xs text-slate-500">{item.organization?.name || item.organizationName} · {item.department}</p>
              <div className="mt-3 flex items-center justify-between text-xs text-slate-500"><span>{item.successor?.user?.name || item.successor?.name || 'No successor'}</span><span>{formatDate(item.updatedAt)}</span></div>
              <div className="mt-3 flex items-center gap-2"><ScoreRing score={item.completenessScore} size={40} /><span className="text-xs text-slate-500">Completeness</span><ArrowRight size={15} className="ml-auto text-slate-400" /></div>
            </Link>
          )) : <EmptyState title="No handovers found" description="Try a different filter or create a new handover." action={<Link to="/handovers/new" className="inline-flex min-h-9 items-center rounded-lg bg-primary-600 px-3 text-sm font-semibold text-white hover:bg-primary-700">Create handover</Link>} />}
        </div>
        <Pagination page={result.pagination.page || page} pages={result.pagination.pages} total={result.pagination.total} onChange={setPage} />
      </Card>
    </div>
  )
}
