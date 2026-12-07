// Lists system-wide handovers with filters and confirmed cascade deletion.
import { useCallback, useEffect, useState } from 'react'
import { Search, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { deleteAdminHandover, getAdminHandovers } from '../../api/adminApi'
import { getOrganizations } from '../../api/userApi'
import StatusBadge from '../../components/handover/StatusBadge'
import Alert from '../../components/ui/Alert'
import Card from '../../components/ui/Card'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import DataTable from '../../components/ui/DataTable'
import Input from '../../components/ui/Input'
import Pagination from '../../components/ui/Pagination'
import ScoreRing from '../../components/ui/ScoreRing'
import Select from '../../components/ui/Select'
import { formatDate, getErrorMessage } from '../../utils/format'

export default function AdminHandovers() {
  const [result, setResult] = useState({ data: [], pagination: { page: 1, pages: 0, total: 0 } })
  const [organizations, setOrganizations] = useState([])
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [organization, setOrganization] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [handoverResponse, organizationResponse] = await Promise.all([
        getAdminHandovers({ page, limit: 10, ...(search.trim() ? { search: search.trim() } : {}), ...(status ? { status } : {}), ...(organization ? { organization } : {}) }),
        getOrganizations(),
      ])
      setResult(handoverResponse)
      setOrganizations(organizationResponse.data)
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not load handovers.'))
    } finally {
      setLoading(false)
    }
  }, [page, search, status, organization])

  useEffect(() => { const timer = window.setTimeout(load, 200); return () => window.clearTimeout(timer) }, [load])

  const remove = async () => {
    await deleteAdminHandover(deleteTarget._id)
    toast.success('Handover and linked records deleted.')
    setDeleteTarget(null)
    await load()
  }

  const columns = [
    { key: 'title', label: 'Handover', render: (item) => <div><Link to={`/handovers/${item._id}`} className="font-semibold text-slate-800 hover:text-primary-700">{item.title}</Link><p className="text-xs text-slate-500">{item.organization?.name || item.organizationName} · {item.department}</p></div> },
    { key: 'createdBy', label: 'Outgoing', render: (item) => item.createdBy?.name || item.outgoingPerson?.name || '—' },
    { key: 'successor', label: 'Successor', render: (item) => item.successor?.user?.name || item.successor?.name || '—' },
    { key: 'status', label: 'Status', render: (item) => <StatusBadge status={item.status} /> },
    { key: 'completenessScore', label: 'Score', render: (item) => <ScoreRing score={item.completenessScore} size={42} /> },
    { key: 'updatedAt', label: 'Updated', render: (item) => formatDate(item.updatedAt) },
    { key: 'actions', label: 'Actions', render: (item) => <button type="button" onClick={() => setDeleteTarget(item)} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label={`Delete ${item.title}`}><Trash2 size={16} /></button> },
  ]

  return (
    <div className="space-y-5">
      <header><p className="text-sm text-slate-500">Review and manage handovers across the system.</p><h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">All handovers</h1></header>
      <Card className="p-0">
        <div className="grid gap-3 p-4 md:grid-cols-[1fr_180px_220px]">
          <div className="relative"><Search size={16} className="absolute left-3 top-[38px] text-slate-400" /><Input label="Search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} placeholder="Title, description, organization" className="pl-9" /></div>
          <Select label="Status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1) }}><option value="">All statuses</option>{['draft', 'pending', 'accepted', 'rejected', 'completed'].map((value) => <option key={value} value={value}>{value}</option>)}</Select>
          <Select label="Organization" value={organization} onChange={(event) => { setOrganization(event.target.value); setPage(1) }}><option value="">All organizations</option>{organizations.map((org) => <option key={org._id} value={org._id}>{org.name}</option>)}</Select>
        </div>
        {error && <div className="px-4 pb-4"><Alert variant="error">{error}<button type="button" onClick={load} className="ml-2 underline">Try again</button></Alert></div>}
        <DataTable columns={columns} rows={result.data} loading={loading} error={error} onRetry={load} emptyTitle="No handovers found" />
        <Pagination page={result.pagination.page || page} pages={result.pagination.pages} total={result.pagination.total} onChange={setPage} />
      </Card>
      <ConfirmDialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} onConfirm={remove} title="Delete handover?" message={`“${deleteTarget?.title || ''}” and its tasks, files, and notifications will be deleted.`} />
    </div>
  )
}
