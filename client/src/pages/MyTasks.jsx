// Loads assigned tasks with status and overdue filters and safe quick updates.
import { useCallback, useEffect, useState } from 'react'
import { CalendarClock, CheckCircle2, Clock3, ListTodo } from 'lucide-react'
import toast from 'react-hot-toast'
import { getMyTasks, updateTask } from '../api/taskApi'
import Alert from '../components/ui/Alert'
import Badge from '../components/ui/Badge'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import Select from '../components/ui/Select'
import Spinner from '../components/ui/Spinner'
import Tabs from '../components/ui/Tabs'
import { formatDate, getErrorMessage } from '../utils/format'

const taskTabs = [
  { value: '', label: 'All tasks' },
  { value: 'Pending', label: 'Pending' },
  { value: 'In Progress', label: 'In progress' },
  { value: 'Completed', label: 'Completed' },
]

export default function MyTasks() {
  const [tasks, setTasks] = useState([])
  const [status, setStatus] = useState('')
  const [overdue, setOverdue] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updating, setUpdating] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await getMyTasks({ ...(status ? { status } : {}), ...(overdue ? { overdue: true } : {}) })
      setTasks(response.data)
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not load your tasks.'))
    } finally {
      setLoading(false)
    }
  }, [status, overdue])

  useEffect(() => { load() }, [load])

  const changeStatus = async (task, nextStatus) => {
    setUpdating(task._id)
    try {
      await updateTask(task._id, { status: nextStatus })
      toast.success('Task status updated.')
      await load()
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, 'Could not update this task.'))
    } finally {
      setUpdating('')
    }
  }

  const openCount = tasks.filter((task) => task.status !== 'Completed').length
  const overdueCount = tasks.filter((task) => task.status !== 'Completed' && task.deadline && new Date(task.deadline) < new Date()).length

  return (
    <div className="space-y-5">
      <header><p className="text-sm text-slate-500">The work assigned to you across handovers.</p><h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">My tasks</h1></header>
      <section className="grid gap-4 sm:grid-cols-3">
        <Card className="flex items-center gap-3"><span className="rounded-lg bg-primary-50 p-2.5 text-primary-700"><ListTodo size={19} /></span><div><p className="text-xs text-slate-500">Showing</p><p className="text-lg font-bold text-slate-900">{tasks.length}</p></div></Card>
        <Card className="flex items-center gap-3"><span className="rounded-lg bg-amber-50 p-2.5 text-amber-700"><Clock3 size={19} /></span><div><p className="text-xs text-slate-500">Open here</p><p className="text-lg font-bold text-slate-900">{openCount}</p></div></Card>
        <Card className="flex items-center gap-3"><span className="rounded-lg bg-red-50 p-2.5 text-red-700"><CalendarClock size={19} /></span><div><p className="text-xs text-slate-500">Overdue here</p><p className="text-lg font-bold text-slate-900">{overdueCount}</p></div></Card>
      </section>
      <Card className="p-0">
        <div className="px-4 pt-2"><Tabs tabs={taskTabs} active={status} onChange={setStatus} /></div>
        <div className="flex justify-end px-4 py-3"><Select label="Deadline filter" value={overdue ? 'overdue' : 'all'} onChange={(event) => setOverdue(event.target.value === 'overdue')} className="w-full sm:w-56"><option value="all">All deadlines</option><option value="overdue">Overdue only</option></Select></div>
        {error && <div className="px-4 pb-4"><Alert variant="error">{error}<button type="button" onClick={load} className="ml-2 underline">Try again</button></Alert></div>}
        {loading ? <div className="flex justify-center py-10"><Spinner label="Loading tasks" /></div> : tasks.length ? (
          <div className="grid gap-3 px-4 pb-4 lg:grid-cols-2">
            {tasks.map((task) => {
              const isOverdue = task.status !== 'Completed' && task.deadline && new Date(task.deadline) < new Date()
              return (
                <article key={task._id} className={`rounded-xl border p-4 ${isOverdue ? 'border-red-200 bg-red-50/30' : 'border-slate-200'}`}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h2 className="text-sm font-semibold text-slate-900">{task.title}</h2>
                      <p className="mt-1 text-xs text-slate-500">{task.handover?.title || 'Handover'} · {task.handover?.organizationName || task.handover?.department}</p>
                    </div>
                    <Badge value={task.priority} />
                  </div>
                  {task.description && <p className="mt-3 text-sm leading-5 text-slate-600">{task.description}</p>}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                    <p className={`text-xs ${isOverdue ? 'font-semibold text-red-600' : 'text-slate-500'}`}>{task.deadline ? `${isOverdue ? 'Overdue · ' : 'Due '}${formatDate(task.deadline)}` : 'No deadline set'}</p>
                    <div className="flex items-center gap-2">
                      {task.status === 'Completed' && <CheckCircle2 size={16} className="text-emerald-600" aria-label="Completed" />}
                      <select aria-label={`Status for ${task.title}`} disabled={updating === task._id} value={task.status} onChange={(event) => changeStatus(task, event.target.value)} className="min-h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-700">
                        {['Pending', 'In Progress', 'Completed'].map((value) => <option key={value} value={value}>{value}</option>)}
                      </select>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        ) : <EmptyState title={overdue ? 'No overdue tasks' : 'No tasks found'} description={overdue ? 'You are up to date on the tasks in this filter.' : 'Assigned tasks from accessible handovers will appear here.'} />}
      </Card>
    </div>
  )
}
