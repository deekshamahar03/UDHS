// Shows a handover's status, content, tasks, resources, and activity history.
import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, Edit3, Send, Trash2 } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import * as handoverApi from '../api/handoverApi'
import { deleteDocument } from '../api/documentApi'
import { getHandoverTasks, updateTask } from '../api/taskApi'
import { useAuth } from '../context/AuthContext'
import ReviewPanel from '../components/handover/ReviewPanel'
import StatusBadge from '../components/handover/StatusBadge'
import DocumentList from '../components/document/DocumentList'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import EmptyState from '../components/ui/EmptyState'
import ProgressBar from '../components/ui/ProgressBar'
import ScoreRing from '../components/ui/ScoreRing'
import Spinner from '../components/ui/Spinner'
import Tabs from '../components/ui/Tabs'
import { formatDate, formatRelativeDate, getErrorMessage } from '../utils/format'

const detailTabs = [
  { value: 'overview', label: 'Overview' },
  { value: 'responsibilities', label: 'Responsibilities' },
  { value: 'tasks', label: 'Tasks' },
  { value: 'contacts', label: 'Contacts & dependencies' },
  { value: 'documents', label: 'Documents' },
  { value: 'activity', label: 'Activity' },
]
const lifecycle = [
  ['draft', 'Draft'],
  ['pending', 'Pending review'],
  ['accepted', 'Accepted'],
  ['completed', 'Completed'],
]

function PersonLine({ title, person }) {
  if (!person) return null
  return <div><p className="text-xs font-medium text-slate-500">{title}</p><p className="mt-1 text-sm font-semibold text-slate-900">{person.name || 'Not specified'}</p><p className="text-xs text-slate-500">{person.email || '—'}{person.designation ? ` · ${person.designation}` : ''}</p></div>
}

export default function HandoverDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [handover, setHandover] = useState(null)
  const [tasks, setTasks] = useState([])
  const [activities, setActivities] = useState([])
  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [busy, setBusy] = useState(false)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [reviewError, setReviewError] = useState('')
  const [deleteOpen, setDeleteOpen] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [recordResponse, taskResponse, activityResponse] = await Promise.all([
        handoverApi.getHandover(id),
        getHandoverTasks(id),
        handoverApi.getHandoverActivities(id),
      ])
      setHandover(recordResponse.data)
      setTasks(taskResponse.data)
      setActivities(activityResponse.data)
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not load this handover.'))
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => { load() }, [load])

  const canEdit = useMemo(() => {
    if (!handover || !user) return false
    return ['admin', 'manager'].includes(user.role)
      || (String(handover.createdBy?._id) === String(user._id) && ['draft', 'rejected'].includes(handover.status))
  }, [handover, user])
  const canDelete = useMemo(() => {
    if (!handover || !user) return false
    return ['admin', 'manager'].includes(user.role)
      || (String(handover.createdBy?._id) === String(user._id) && handover.status === 'draft')
  }, [handover, user])
  const canReview = handover?.status === 'pending'
    && (user?.role === 'admin' || String(handover?.successor?.user?._id) === String(user?._id))
  const canComplete = handover?.status === 'accepted'
    && (['admin', 'manager'].includes(user?.role) || String(handover?.createdBy?._id) === String(user?._id))
  const canManageTasks = ['admin', 'manager'].includes(user?.role)
    || String(handover?.createdBy?._id) === String(user?._id)
  const taskProgress = handover?.taskProgress || { total: 0, completed: 0, percentage: 0 }

  const act = async (action, successMessage) => {
    setBusy(true)
    setActionError('')
    try {
      await action()
      if (successMessage) toast.success(successMessage)
      await load()
    } catch (requestError) {
      const message = getErrorMessage(requestError, 'The action could not be completed.')
      setActionError(message)
      toast.error(message)
    } finally {
      setBusy(false)
    }
  }

  const submitForReview = () => act(() => handoverApi.submitHandover(id), 'Handover submitted for review.')
  const complete = () => act(() => handoverApi.completeHandover(id), 'Handover marked complete.')

  const review = async (payload) => {
    setBusy(true)
    setReviewError('')
    try {
      const response = await handoverApi.reviewHandover(id, payload)
      toast.success(`Handover ${payload.decision}.`)
      setReviewOpen(false)
      if (response.data) setHandover((current) => ({ ...current, ...response.data }))
      await load()
      return true
    } catch (requestError) {
      setReviewError(getErrorMessage(requestError, 'Could not submit the review.'))
      return false
    } finally {
      setBusy(false)
    }
  }

  const removeHandover = async () => {
    await handoverApi.deleteHandover(id)
    toast.success('Handover deleted.')
    navigate('/handovers', { replace: true })
  }

  const removeDocument = async (item) => {
    await deleteDocument(item._id)
    setHandover((current) => ({ ...current, documents: current.documents.filter((document) => document._id !== item._id) }))
    toast.success('Resource deleted.')
  }

  const changeTaskStatus = async (task, status) => {
    try {
      await updateTask(task._id, { status })
      toast.success('Task status updated.')
      await load()
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, 'Could not update task status.'))
    }
  }

  if (loading && !handover) return <Spinner label="Loading handover" />
  if (error && !handover) return <Alert variant="error" title="Handover unavailable">{error}<button type="button" onClick={load} className="ml-2 font-semibold underline">Try again</button></Alert>
  if (!handover) return <EmptyState title="Handover not found" description="It may have been deleted or you may not have access." action={<Link to="/handovers"><Button>Back to handovers</Button></Link>} />

  const currentStep = lifecycle.findIndex(([status]) => status === handover.status)
  const shownStep = handover.status === 'rejected' ? 1 : currentStep

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
        <div className="min-w-0">
          <Link to="/handovers" className="mb-2 inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-primary-700"><ArrowLeft size={14} /> All handovers</Link>
          <div className="flex flex-wrap items-center gap-3"><h1 className="text-2xl font-bold tracking-tight text-slate-950">{handover.title}</h1><StatusBadge status={handover.status} /></div>
          <p className="mt-1 text-sm text-slate-500">{handover.organization?.name || handover.organizationName} · {handover.department}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {canEdit && <Link to={`/handovers/${id}/edit`} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"><Edit3 size={15} /> Edit</Link>}
          {['draft', 'rejected'].includes(handover.status) && <Button loading={busy} onClick={submitForReview}><Send size={15} /> Submit</Button>}
          {canReview && <Button onClick={() => { setReviewOpen(true); setReviewError('') }}>Review</Button>}
          {canComplete && <Button loading={busy} onClick={complete}><CheckCircle2 size={16} /> Mark complete</Button>}
          {canDelete && <Button variant="danger" onClick={() => setDeleteOpen(true)}><Trash2 size={15} /> Delete</Button>}
        </div>
      </div>

      {actionError && <Alert variant="error">{actionError}</Alert>}
      {handover.status === 'rejected' && handover.review?.comment && <Alert variant="error" title="Changes requested">{handover.review.comment}</Alert>}

      <Card className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
        <div>
          <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {lifecycle.map(([status, label], index) => {
              const active = index <= shownStep && handover.status !== 'rejected'
              const rejected = handover.status === 'rejected' && status === 'pending'
              return <li key={status} className="flex items-center gap-2"><span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${active ? 'bg-primary-600 text-white' : rejected ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-500'}`}>{rejected ? '!' : index + 1}</span><span className={`text-xs font-medium ${active || rejected ? 'text-slate-800' : 'text-slate-400'}`}>{rejected ? 'Changes requested' : label}</span></li>
            })}
          </ol>
          <div className="mt-5 max-w-xl"><ProgressBar value={taskProgress.percentage} label={`Task progress · ${taskProgress.completed} of ${taskProgress.total} complete`} /></div>
        </div>
        <div className="flex items-center gap-3 md:border-l md:border-slate-100 md:pl-6"><ScoreRing score={handover.completeness?.score ?? handover.completenessScore} size={72} /><div><p className="text-xs text-slate-500">Completeness</p><p className="text-lg font-bold text-slate-900">{handover.completeness?.score ?? handover.completenessScore}%</p></div></div>
      </Card>

      <Card className="p-0">
        <div className="px-4 pt-2 md:px-5"><Tabs tabs={detailTabs} active={activeTab} onChange={setActiveTab} /></div>
        <div className="p-4 md:p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <section><h2 className="text-sm font-semibold text-slate-900">Handover summary</h2><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{handover.description}</p></section>
              <div className="grid gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2"><PersonLine title="Outgoing person" person={handover.outgoingPerson} /><PersonLine title="Successor" person={handover.successor} /></div>
              <div className="grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
                <div><p className="text-xs font-medium text-slate-500">Created</p><p className="mt-1 text-sm text-slate-800">{formatDate(handover.createdAt)}</p></div>
                <div><p className="text-xs font-medium text-slate-500">Last updated</p><p className="mt-1 text-sm text-slate-800">{formatRelativeDate(handover.updatedAt)}</p></div>
                <div><p className="text-xs font-medium text-slate-500">Upcoming deadlines</p><p className="mt-1 text-sm text-slate-800">{handover.upcomingDeadlines?.length || 0}</p></div>
              </div>
              {handover.notes && <section className="border-t border-slate-100 pt-5"><h2 className="text-sm font-semibold text-slate-900">Notes and instructions</h2><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{handover.notes}</p></section>}
            </div>
          )}

          {activeTab === 'responsibilities' && (
            handover.responsibilities?.length ? <div className="grid gap-3 md:grid-cols-2">{handover.responsibilities.map((item, index) => <article key={`${item.title}-${index}`} className="rounded-xl border border-slate-200 p-4"><div className="flex items-start justify-between gap-3"><h3 className="text-sm font-semibold text-slate-900">{item.title}</h3><span className="rounded-full bg-slate-100 px-2 py-1 text-[11px] capitalize text-slate-600">{item.priority} · {item.frequency}</span></div><p className="mt-2 text-sm leading-6 text-slate-600">{item.description || 'No description provided.'}</p></article>)}</div> : <EmptyState title="No responsibilities listed" description="Edit the handover to add recurring and one-time responsibilities." />
          )}

          {activeTab === 'tasks' && (
            tasks.length ? <div className="space-y-3">{tasks.map((task) => {
              const assignedUserId = typeof task.assignedTo === 'object' ? task.assignedTo?._id : task.assignedTo
              const canChangeStatus = canManageTasks || String(assignedUserId) === String(user?._id)
              return <article key={task._id} className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center"><div className="min-w-0 flex-1"><h3 className="text-sm font-semibold text-slate-900">{task.title}</h3><p className="mt-1 text-xs text-slate-500">{task.assignedTo?.name || 'Unassigned'} · {task.deadline ? `Due ${formatDate(task.deadline)}` : 'No deadline'}</p>{task.description && <p className="mt-2 text-sm text-slate-600">{task.description}</p>}</div><div className="flex items-center gap-2"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs capitalize text-slate-600">{task.priority}</span><select aria-label={`Status for ${task.title}`} disabled={!canChangeStatus} value={task.status} onChange={(event) => changeTaskStatus(task, event.target.value)} className="min-h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-700 disabled:opacity-60"><option>Pending</option><option>In Progress</option><option>Completed</option></select></div></article>
            })}</div> : <EmptyState title="No tasks added" description="Add tasks while editing the handover." action={canEdit && <Link to={`/handovers/${id}/edit`}><Button size="sm">Add tasks</Button></Link>} />
          )}

          {activeTab === 'contacts' && (
            <div className="space-y-7">
              <section><h2 className="mb-3 text-sm font-semibold text-slate-900">Key contacts</h2>{handover.contacts?.length ? <div className="grid gap-3 md:grid-cols-2">{handover.contacts.map((contact, index) => <article key={`${contact.name}-${index}`} className="rounded-xl border border-slate-200 p-4"><h3 className="text-sm font-semibold text-slate-900">{contact.name}</h3><p className="mt-1 text-xs text-slate-500">{[contact.role, contact.organization].filter(Boolean).join(' · ') || 'Contact'}</p><p className="mt-2 text-sm text-slate-600">{contact.email || contact.phone || 'No contact details'}</p>{contact.notes && <p className="mt-2 text-xs leading-5 text-slate-500">{contact.notes}</p>}</article>)}</div> : <EmptyState title="No contacts added" />}</section>
              <section className="border-t border-slate-100 pt-6"><h2 className="mb-3 text-sm font-semibold text-slate-900">Dependencies</h2>{handover.dependencies?.length ? <div className="grid gap-3 md:grid-cols-2">{handover.dependencies.map((dependency, index) => <article key={`${dependency.name}-${index}`} className="rounded-xl border border-slate-200 p-4"><div className="flex justify-between gap-3"><h3 className="text-sm font-semibold text-slate-900">{dependency.name}</h3><span className="text-xs capitalize text-slate-500">{dependency.criticality} · {dependency.type}</span></div><p className="mt-2 text-sm text-slate-600">{dependency.description || 'No description provided.'}</p>{dependency.accessInfo && <p className="mt-2 text-xs leading-5 text-slate-500">Access: {dependency.accessInfo}</p>}</article>)}</div> : <EmptyState title="No dependencies documented" />}</section>
              {handover.upcomingDeadlines?.length > 0 && <section className="border-t border-slate-100 pt-6"><h2 className="mb-3 text-sm font-semibold text-slate-900">Upcoming deadlines</h2><ul className="divide-y divide-slate-100">{handover.upcomingDeadlines.map((deadline, index) => <li key={`${deadline.title}-${index}`} className="flex justify-between gap-3 py-3"><div><p className="text-sm font-medium text-slate-800">{deadline.title}</p><p className="text-xs text-slate-500">{deadline.description}</p></div><time className="shrink-0 text-xs text-slate-500">{formatDate(deadline.date)}</time></li>)}</ul></section>}
            </div>
          )}

          {activeTab === 'documents' && <DocumentList documents={handover.documents} canDelete={canManageTasks} onDelete={removeDocument} />}
          {activeTab === 'activity' && (
            activities.length ? <ol className="space-y-5">{activities.map((activity) => <li key={activity._id} className="relative flex gap-3"><span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-primary-500 ring-4 ring-primary-50" /><div className="min-w-0 flex-1"><p className="text-sm text-slate-700">{activity.description}</p><p className="mt-1 text-xs text-slate-500">{activity.user?.name || 'A team member'} · {formatRelativeDate(activity.createdAt)}</p></div></li>)}</ol> : <EmptyState title="No activity yet" description="Handover changes and reviews will appear here." />
          )}
        </div>
      </Card>

      <ReviewPanel review={handover.review} open={reviewOpen} onClose={() => setReviewOpen(false)} onSubmit={review} submitting={busy} error={reviewError} />
      <ConfirmDialog open={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={removeHandover} title="Delete handover?" message="This also removes its tasks, documents, and related notifications. This action cannot be undone." />
    </div>
  )
}
