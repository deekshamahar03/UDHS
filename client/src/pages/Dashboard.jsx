// Loads real dashboard summaries and renders operational alerts and activity.
import { useCallback, useEffect, useState } from 'react'
import { Activity, ArrowRight, ArrowUpRight, CheckSquare, Clock3, FileCheck2, ListTodo } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Link } from 'react-router-dom'
import { getDashboardStats } from '../api/dashboardApi'
import Alert from '../components/ui/Alert'
import Badge from '../components/ui/Badge'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import ScoreRing from '../components/ui/ScoreRing'
import Spinner from '../components/ui/Spinner'
import StatCard from '../components/ui/StatCard'
import { getErrorMessage, formatDate, formatRelativeDate } from '../utils/format'

const chartColors = ['#94a3b8', '#f59e0b', '#3b82f6', '#ef4444', '#10b981']
const priorityColors = { low: '#94a3b8', medium: '#f59e0b', high: '#ef4444' }

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadStats = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await getDashboardStats()
      setStats(response.data)
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not load dashboard data.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadStats() }, [loadStats])

  if (loading && !stats) return <Spinner label="Loading your dashboard" />
  if (error && !stats) return <Alert variant="error" title="Dashboard unavailable">{error}<button type="button" onClick={loadStats} className="ml-2 font-semibold underline">Try again</button></Alert>
  if (!stats) return <EmptyState title="Dashboard data is not available" />

  const taskStats = stats.assignedTasks || {}
  const metrics = [
    { label: 'Total handovers', value: stats.totalHandovers, note: 'Accessible to you', icon: FileCheck2, tone: 'blue' },
    { label: 'Pending review', value: stats.pendingHandovers, note: 'Waiting for a decision', icon: Clock3, tone: 'amber' },
    { label: 'Completed', value: stats.completedHandovers, note: 'Transitions completed', icon: CheckSquare, tone: 'green' },
    { label: 'My open tasks', value: (taskStats.pending || 0) + (taskStats.inProgress || 0), note: `${taskStats.overdue || 0} overdue`, icon: ListTodo, tone: taskStats.overdue ? 'red' : 'blue' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-slate-500">Your workspace at a glance</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">Dashboard</h2>
        </div>
        <Link to="/handovers/new" className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary-600 px-4 text-sm font-semibold text-white hover:bg-primary-700">
          New handover <ArrowUpRight size={16} />
        </Link>
      </div>

      {error && <Alert variant="warning" title="Some information may be out of date">{error}<button type="button" onClick={loadStats} className="ml-2 font-semibold underline">Refresh</button></Alert>}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Summary statistics">
        {metrics.map((metric) => <StatCard key={metric.label} {...metric} />)}
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div><h3 className="font-semibold text-slate-900">Handover status</h3><p className="mt-1 text-xs text-slate-500">Current accessible handovers</p></div>
            <span className="rounded-lg bg-primary-50 p-2 text-primary-700"><Activity size={18} /></span>
          </div>
          {stats.statusBreakdown?.some((item) => item.count > 0) ? (
            <div className="grid items-center gap-3 sm:grid-cols-[1fr_1fr]">
              <div className="h-52 min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={stats.statusBreakdown} dataKey="count" nameKey="status" innerRadius={52} outerRadius={78} paddingAngle={3}>
                      {stats.statusBreakdown.map((item, index) => <Cell key={item.status} fill={chartColors[index % chartColors.length]} />)}
                    </Pie>
                    <Tooltip formatter={(value, name) => [value, name]} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="space-y-2">
                {stats.statusBreakdown.map((item, index) => (
                  <li key={item.status} className="flex items-center justify-between gap-3 text-sm">
                    <span className="flex items-center gap-2 text-slate-600"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: chartColors[index % chartColors.length] }} />{item.status}</span>
                    <span className="font-semibold text-slate-900">{item.count}</span>
                  </li>
                ))}
                <li className="flex items-center justify-between border-t border-slate-100 pt-2 text-sm"><span className="text-slate-500">Average completeness</span><span className="font-semibold text-slate-900">{stats.avgCompleteness}%</span></li>
              </ul>
            </div>
          ) : <EmptyState title="No handovers yet" description="Create a handover to begin tracking a transition." />}
        </Card>
        <Card>
          <div className="mb-4"><h3 className="font-semibold text-slate-900">Tasks by priority</h3><p className="mt-1 text-xs text-slate-500">Tasks assigned to you or in your organization</p></div>
          {stats.tasksByPriority?.some((item) => item.count > 0) ? (
            <div className="h-56 min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.tasksByPriority} margin={{ top: 10, right: 12, left: -18, bottom: 4 }}>
                  <CartesianGrid stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="priority" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <Tooltip cursor={{ fill: '#f8fafc' }} />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={56}>
                    {stats.tasksByPriority.map((item) => <Cell key={item.priority} fill={priorityColors[item.priority] || '#3b82f6'} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : <EmptyState title="No assigned tasks yet" description="Tasks will appear here when they are part of your accessible handovers." />}
        </Card>
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <Card className="p-0">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div><h3 className="font-semibold text-slate-900">Missing information</h3><p className="mt-1 text-xs text-slate-500">Handovers that could use more detail</p></div>
            <Link to="/handovers" className="inline-flex items-center gap-1 text-xs font-semibold text-primary-700 hover:text-primary-800">All handovers <ArrowRight size={14} /></Link>
          </div>
          {stats.missingInfoAlerts?.length ? (
            <ul className="divide-y divide-slate-100">
              {stats.missingInfoAlerts.map((item) => (
                <li key={item.handoverId} className="flex items-center gap-3 px-5 py-3.5">
                  <ScoreRing score={item.score} size={54} />
                  <div className="min-w-0 flex-1">
                    <Link to={`/handovers/${item.handoverId}`} className="block truncate text-sm font-semibold text-slate-800 hover:text-primary-700">{item.title}</Link>
                    <p className="mt-1 truncate text-xs text-slate-500">{item.warnings?.[0]?.message || 'Review handover details'}</p>
                  </div>
                  <ArrowRight size={15} className="shrink-0 text-slate-400" />
                </li>
              ))}
            </ul>
          ) : <EmptyState title="No missing information alerts" description="There are no low-completeness handovers to review." />}
        </Card>

        <Card className="p-0">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="font-semibold text-slate-900">Upcoming deadlines</h3>
            <p className="mt-1 text-xs text-slate-500">Open tasks due within the next week</p>
          </div>
          {stats.upcomingDeadlines?.length ? (
            <ul className="divide-y divide-slate-100">
              {stats.upcomingDeadlines.map((task) => (
                <li key={task._id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-800">{task.title}</p>
                    <p className="mt-1 truncate text-xs text-slate-500">{task.handover?.title || 'Handover'} · {task.assignedTo?.name || 'Unassigned'}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <Badge value={task.priority} />
                    <p className="mt-1 text-[11px] text-slate-500">{formatDate(task.deadline)}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : <EmptyState title="No deadlines coming up" description="Tasks due in the next seven days will appear here." />}
        </Card>
      </section>

      <Card className="p-0">
        <div className="border-b border-slate-100 px-5 py-4"><h3 className="font-semibold text-slate-900">Recent activity</h3><p className="mt-1 text-xs text-slate-500">Updates across the handovers you can access</p></div>
        {stats.recentActivities?.length ? (
          <ul className="divide-y divide-slate-100">
            {stats.recentActivities.map((activity) => (
              <li key={activity._id} className="flex items-start gap-3 px-5 py-3.5">
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary-50 text-primary-700"><Activity size={15} /></span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-slate-700">{activity.description}</p>
                  <p className="mt-1 truncate text-xs text-slate-500">{activity.user?.name || 'A team member'}{activity.handover?.title ? ` · ${activity.handover.title}` : ''}</p>
                </div>
                <time className="shrink-0 text-xs text-slate-400" dateTime={activity.createdAt}>{formatRelativeDate(activity.createdAt)}</time>
              </li>
            ))}
          </ul>
        ) : <EmptyState title="No recent activity" description="Important handover updates will appear here." />}
      </Card>
    </div>
  )
}
