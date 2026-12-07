// Edits one task row and searches active users for an assignee.
import { useEffect, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { searchUsers } from '../../api/userApi'
import Input from '../ui/Input'
import Select from '../ui/Select'
import Textarea from '../ui/Textarea'

export default function TaskForm({ task, index, onChange, onRemove }) {
  const [query, setQuery] = useState(task.assigneeName || '')
  const [matches, setMatches] = useState([])
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState('')

  useEffect(() => {
    if (query.trim().length < 2 || query === task.assigneeName) {
      setMatches([])
      return undefined
    }
    const timer = window.setTimeout(async () => {
      setSearching(true)
      setSearchError('')
      try {
        const response = await searchUsers(query.trim())
        setMatches(response.data)
      } catch (error) {
        setSearchError(error.response?.data?.message || 'Could not search users.')
      } finally {
        setSearching(false)
      }
    }, 300)
    return () => window.clearTimeout(timer)
  }, [query, task.assigneeName])

  const update = (key, value) => onChange({ ...task, [key]: value })
  const selectUser = (user) => {
    setQuery(user.name)
    setMatches([])
    onChange({ ...task, assignedTo: user._id, assigneeName: user.name })
  }

  return (
    <section className="rounded-xl border border-slate-200 p-4">
      <div className="mb-4 flex items-center justify-between"><h3 className="text-sm font-semibold text-slate-800">Task {index + 1}</h3><button type="button" onClick={onRemove} aria-label={`Remove task ${index + 1}`} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Title" required maxLength={200} value={task.title} onChange={(event) => update('title', event.target.value)} />
        <Select label="Priority" value={task.priority || 'medium'} onChange={(event) => update('priority', event.target.value)}>
          {['low', 'medium', 'high'].map((value) => <option key={value} value={value}>{value}</option>)}
        </Select>
        <Input label="Deadline" type="date" value={task.deadline || ''} onChange={(event) => update('deadline', event.target.value)} />
        <div className="relative">
          <Input label="Assign to" value={query} onChange={(event) => { setQuery(event.target.value); update('assignedTo', ''); update('assigneeName', '') }} placeholder="Search name or email" autoComplete="off" />
          {searching && <p className="mt-1 text-xs text-slate-500">Searching…</p>}
          {searchError && <p role="alert" className="mt-1 text-xs text-red-600">{searchError}</p>}
          {matches.length > 0 && (
            <ul className="absolute z-20 mt-1 max-h-44 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
              {matches.map((user) => <li key={user._id}><button type="button" onClick={() => selectUser(user)} className="w-full px-3 py-2 text-left hover:bg-primary-50"><span className="block text-sm font-medium text-slate-800">{user.name}</span><span className="text-xs text-slate-500">{user.email}</span></button></li>)}
            </ul>
          )}
        </div>
        <div className="sm:col-span-2"><Textarea label="Description" rows={2} maxLength={2000} value={task.description || ''} onChange={(event) => update('description', event.target.value)} /></div>
      </div>
    </section>
  )
}
