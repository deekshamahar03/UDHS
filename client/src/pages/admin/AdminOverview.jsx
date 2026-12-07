// Displays system-wide counts and administrator activity charts.
import { useCallback, useEffect, useState } from 'react'
import { Activity, Building2, Files, ListChecks, Users, Workflow } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { getAdminOverview } from '../../api/adminApi'
import Alert from '../../components/ui/Alert'
import Card from '../../components/ui/Card'
import EmptyState from '../../components/ui/EmptyState'
import Spinner from '../../components/ui/Spinner'
import StatCard from '../../components/ui/StatCard'
import { formatDate, getErrorMessage } from '../../utils/format'

const colors = ['#94a3b8', '#f59e0b', '#3b82f6', '#ef4444', '#10b981']

export default function AdminOverview() {
  const [overview, setOverview] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await getAdminOverview()
      setOverview(response.data)
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not load the admin overview.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])
  if (loading) return <Spinner label="Loading system overview" />
  if (error) return <Alert variant="error" title="Overview unavailable">{error}<button type="button" onClick={load} className="ml-2 font-semibold underline">Try again</button></Alert>
  if (!overview) return <EmptyState title="Overview data is not available" />

  const counts = overview.counts
  const metrics = [
    { label: 'Users', value: counts.users, icon: Users, tone: 'blue' },
    { label: 'Organizations', value: counts.organizations, icon: Building2, tone: 'green' },
    { label: 'Handovers', value: counts.handovers, icon: Workflow, tone: 'amber' },
    { label: 'Tasks', value: counts.tasks, icon: ListChecks, tone: 'blue' },
    { label: 'Documents', value: counts.documents, icon: Files, tone: 'green' },
    { label: 'Activities', value: counts.activities, icon: Activity, tone: 'amber' },
  ]

  return (
    <div className="space-y-5">
      <header><p className="text-sm text-slate-500">A system-wide view of organizations, handovers, and activity.</p><h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">Admin overview</h1></header>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{metrics.map((metric) => <StatCard key={metric.label} {...metric} />)}</section>
      <section className="grid gap-5 xl:grid-cols-2">
        <Card>
          <h2 className="font-semibold text-slate-900">Handover status</h2><p className="mt-1 text-xs text-slate-500">All system handovers</p>
          {overview.handoversByStatus.some((row) => row.count > 0) ? <div className="mt-3 grid items-center gap-2 sm:grid-cols-2">
            <div className="h-56 min-w-0"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={overview.handoversByStatus} dataKey="count" nameKey="status" innerRadius={55} outerRadius={82} paddingAngle={3}>{overview.handoversByStatus.map((row, index) => <Cell key={row.status} fill={colors[index % colors.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div>
            <ul className="space-y-2">{overview.handoversByStatus.map((row, index) => <li key={row.status} className="flex items-center justify-between text-sm"><span className="flex items-center gap-2 capitalize text-slate-600"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: colors[index % colors.length] }} />{row.status}</span><b className="text-slate-900">{row.count}</b></li>)}</ul>
          </div> : <EmptyState title="No handovers yet" />}
        </Card>
        <Card>
          <h2 className="font-semibold text-slate-900">Users by role</h2><p className="mt-1 text-xs text-slate-500">Active accounts across the system</p>
          <div className="mt-4 h-56 min-w-0"><ResponsiveContainer width="100%" height="100%"><BarChart data={overview.usersByRole} margin={{ left: -18, right: 12, top: 8 }}><CartesianGrid stroke="#f1f5f9" vertical={false} /><XAxis dataKey="role" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} /><YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 11 }} /><Tooltip /><Bar dataKey="count" fill="#2563eb" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>
        </Card>
      </section>
      <section className="grid gap-5 xl:grid-cols-2">
        <Card><h2 className="font-semibold text-slate-900">Activity · last 14 days</h2><p className="mt-1 text-xs text-slate-500">Daily recorded system events</p><div className="mt-4 h-60 min-w-0"><ResponsiveContainer width="100%" height="100%"><BarChart data={overview.activityPerDay} margin={{ left: -18, right: 8, top: 8 }}><CartesianGrid stroke="#f1f5f9" vertical={false} /><XAxis dataKey="date" tickFormatter={(value) => formatDate(value, 'MMM d')} tickLine={false} axisLine={false} tick={{ fontSize: 10 }} /><YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 11 }} /><Tooltip labelFormatter={(value) => formatDate(value)} /><Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div></Card>
        <Card><h2 className="font-semibold text-slate-900">Handovers by organization type</h2><p className="mt-1 text-xs text-slate-500">Distribution of transition records</p>{overview.handoversByOrganizationType.length ? <ul className="mt-5 divide-y divide-slate-100">{overview.handoversByOrganizationType.map((row) => <li key={row.type} className="flex items-center justify-between py-3 text-sm"><span className="capitalize text-slate-600">{row.type}</span><span className="font-semibold text-slate-900">{row.count}</span></li>)}</ul> : <EmptyState title="No organization data" />}</Card>
      </section>
    </div>
  )
}
