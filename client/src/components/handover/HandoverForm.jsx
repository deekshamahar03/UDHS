// Implements the seven-step handover draft editor.
import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, FilePlus2, Save, Send } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import * as handoverApi from '../../api/handoverApi'
import { createTask, deleteTask, getHandoverTasks, updateTask } from '../../api/taskApi'
import { createDocument, deleteDocument } from '../../api/documentApi'
import { searchUsers } from '../../api/userApi'
import { useAuth } from '../../context/AuthContext'
import ContactList from './ContactList'
import CompletenessPanel from './CompletenessPanel'
import DeadlineList from './DeadlineList'
import DependencyList from './DependencyList'
import ResponsibilityList from './ResponsibilityList'
import TaskForm from '../task/TaskForm'
import DocumentList from '../document/DocumentList'
import Alert from '../ui/Alert'
import Button from '../ui/Button'
import Card from '../ui/Card'
import Input from '../ui/Input'
import Select from '../ui/Select'
import Spinner from '../ui/Spinner'
import Textarea from '../ui/Textarea'
import { getErrorMessage } from '../../utils/format'

const steps = ['Basic info', 'People', 'Responsibilities', 'Tasks & deadlines', 'Contacts & dependencies', 'Documents & notes', 'Review']
const categories = ['sop', 'policy', 'report', 'credentials-guide', 'contract', 'template', 'reference', 'other']
const makeRow = () => ({ id: crypto.randomUUID() })

function mapRows(items = []) {
  return items.map((item) => ({ ...item, id: crypto.randomUUID() }))
}

function mapTask(task) {
  const user = task.assignedTo
  const userId = typeof user === 'object' ? user?._id || '' : user || ''
  return {
    ...task,
    deadline: task.deadline ? new Date(task.deadline).toISOString().slice(0, 10) : '',
    assignedTo: userId,
    assigneeName: user?.name || '',
  }
}

export default function HandoverForm() {
  const { id: routeId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [handoverId, setHandoverId] = useState(routeId || '')
  const [step, setStep] = useState(0)
  const [form, setForm] = useState(() => ({
    title: '',
    organization: user?.organization?._id || '',
    organizationName: user?.organization?.name || '',
    department: user?.department || '',
    description: '',
    outgoingPerson: { name: user?.name || '', email: user?.email || '', designation: user?.designation || '', lastWorkingDate: '' },
    successor: { user: '', name: '', email: '', designation: '', startDate: '' },
    responsibilities: [],
    contacts: [],
    dependencies: [],
    upcomingDeadlines: [],
    notes: '',
  }))
  const [tasks, setTasks] = useState([])
  const [originalTaskIds, setOriginalTaskIds] = useState([])
  const [documents, setDocuments] = useState([])
  const [resourceDraft, setResourceDraft] = useState({ title: '', type: 'file', category: 'reference', description: '', content: '', url: '', file: null, tags: '' })
  const [queuedResources, setQueuedResources] = useState([])
  const [successorQuery, setSuccessorQuery] = useState('')
  const [userMatches, setUserMatches] = useState([])
  const [searchingUsers, setSearchingUsers] = useState(false)
  const [loadingRecord, setLoadingRecord] = useState(Boolean(routeId))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [completenessRefresh, setCompletenessRefresh] = useState(0)

  const editing = Boolean(routeId || handoverId)
  const heading = editing ? 'Edit handover' : 'Create handover'
  const formId = routeId || handoverId
  const sectionName = steps[step]

  useEffect(() => {
    if (!routeId) return
    let active = true
    setLoadingRecord(true)
    Promise.all([handoverApi.getHandover(routeId), getHandoverTasks(routeId)])
      .then(([handoverResponse, taskResponse]) => {
        if (!active) return
        const record = handoverResponse.data
        const org = record.organization
        setForm({
          title: record.title || '',
          organization: org?._id || '',
          organizationName: org?.name || record.organizationName || '',
          department: record.department || '',
          description: record.description || '',
          outgoingPerson: {
            name: record.outgoingPerson?.name || '',
            email: record.outgoingPerson?.email || '',
            designation: record.outgoingPerson?.designation || '',
            lastWorkingDate: record.outgoingPerson?.lastWorkingDate ? new Date(record.outgoingPerson.lastWorkingDate).toISOString().slice(0, 10) : '',
          },
          successor: {
            user: record.successor?.user?._id || '',
            name: record.successor?.name || record.successor?.user?.name || '',
            email: record.successor?.email || record.successor?.user?.email || '',
            designation: record.successor?.designation || record.successor?.user?.designation || '',
            startDate: record.successor?.startDate ? new Date(record.successor.startDate).toISOString().slice(0, 10) : '',
          },
          responsibilities: mapRows(record.responsibilities),
          contacts: mapRows(record.contacts),
          dependencies: mapRows(record.dependencies),
          upcomingDeadlines: mapRows((record.upcomingDeadlines || []).map((item) => ({ ...item, date: item.date ? new Date(item.date).toISOString().slice(0, 10) : '' }))),
          notes: record.notes || '',
        })
        setSuccessorQuery(record.successor?.user?.name || '')
        setTasks(taskResponse.data.map(mapTask))
        setOriginalTaskIds(taskResponse.data.map((task) => task._id))
        setDocuments(record.documents || [])
        setHandoverId(routeId)
      })
      .catch((requestError) => {
        if (active) setError(getErrorMessage(requestError, 'Could not load this handover.'))
      })
      .finally(() => { if (active) setLoadingRecord(false) })
    return () => { active = false }
  }, [routeId])

  useEffect(() => {
    if (successorQuery.trim().length < 2 || successorQuery === form.successor.name) {
      setUserMatches([])
      return undefined
    }
    const timer = window.setTimeout(async () => {
      setSearchingUsers(true)
      try {
        const response = await searchUsers(successorQuery.trim())
        setUserMatches(response.data)
      } catch (requestError) {
        setError(getErrorMessage(requestError, 'Could not search for successors.'))
      } finally {
        setSearchingUsers(false)
      }
    }, 300)
    return () => window.clearTimeout(timer)
  }, [successorQuery, form.successor.name])

  const updateForm = (field, value) => setForm((current) => ({ ...current, [field]: value }))
  const updatePerson = (field, value) => setForm((current) => ({ ...current, outgoingPerson: { ...current.outgoingPerson, [field]: value } }))
  const updateSuccessor = (field, value) => setForm((current) => ({ ...current, successor: { ...current.successor, [field]: value } }))

  const validate = (forSubmit = false) => {
    if (form.title.trim().length < 2) return 'Enter a handover title with at least 2 characters.'
    if (!form.organization && !form.organizationName.trim()) return 'Enter an organization name.'
    if (!form.department.trim()) return 'Enter a department or team.'
    if (!form.description.trim()) return 'Add a short handover description.'
    if (!form.outgoingPerson.name.trim() || !form.outgoingPerson.email.trim()) return 'Add the outgoing person’s name and email.'
    if (forSubmit && !form.successor.user) return 'Choose an active registered successor before submitting.'
    const incompleteResponsibility = form.responsibilities.some((item) => !item.title.trim())
    if (incompleteResponsibility) return 'Complete or remove each responsibility row.'
    if (form.contacts.some((item) => !item.name.trim())) return 'Complete or remove each contact row.'
    if (form.dependencies.some((item) => !item.name.trim())) return 'Complete or remove each dependency row.'
    if (form.upcomingDeadlines.some((item) => !item.title.trim() || !item.date)) return 'Complete or remove each upcoming deadline row.'
    if (tasks.some((item) => !item.title.trim())) return 'Complete or remove each task row.'
    return ''
  }

  const buildPayload = () => ({
    title: form.title.trim(),
    ...(form.organization ? { organization: form.organization } : { organizationName: form.organizationName.trim() }),
    department: form.department.trim(),
    description: form.description.trim(),
    outgoingPerson: {
      name: form.outgoingPerson.name.trim(),
      email: form.outgoingPerson.email.trim(),
      designation: form.outgoingPerson.designation.trim(),
      ...(form.outgoingPerson.lastWorkingDate ? { lastWorkingDate: form.outgoingPerson.lastWorkingDate } : {}),
    },
    successor: {
      ...(form.successor.user ? { user: form.successor.user } : {}),
      name: form.successor.name.trim(),
      email: form.successor.email.trim(),
      designation: form.successor.designation.trim(),
      ...(form.successor.startDate ? { startDate: form.successor.startDate } : {}),
    },
    responsibilities: form.responsibilities.map(({ id, ...item }) => item),
    contacts: form.contacts.map(({ id, ...item }) => item),
    dependencies: form.dependencies.map(({ id, ...item }) => item),
    upcomingDeadlines: form.upcomingDeadlines.map(({ id, ...item }) => item),
    notes: form.notes.trim(),
  })

  const syncTasks = async (id) => {
    const keptIds = tasks.filter((task) => task._id).map((task) => task._id)
    for (const taskId of originalTaskIds.filter((taskId) => !keptIds.includes(taskId))) await deleteTask(taskId)
    const savedTasks = []
    for (const task of tasks) {
      if (!task.title.trim()) continue
      const payload = {
        title: task.title.trim(),
        description: task.description || '',
        priority: task.priority || 'medium',
        ...(task._id ? { deadline: task.deadline || '', assignedTo: task.assignedTo || '' } : {}),
        ...(!task._id && task.deadline ? { deadline: task.deadline } : {}),
        ...(!task._id && task.assignedTo ? { assignedTo: task.assignedTo } : {}),
      }
      const response = task._id ? await updateTask(task._id, payload) : await createTask(id, payload)
      savedTasks.push(mapTask({ ...response.data, assigneeName: task.assigneeName }))
    }
    setTasks(savedTasks)
    setOriginalTaskIds(savedTasks.map((task) => task._id))
  }

  const createQueuedResources = async (id) => {
    for (const resource of queuedResources) {
      const tags = resource.tags.split(',').map((tag) => tag.trim()).filter(Boolean)
      let payload
      if (resource.type === 'file') {
        if (!resource.file) throw new Error(`Choose a file for “${resource.title}”.`)
        payload = new FormData()
        payload.append('title', resource.title.trim())
        payload.append('type', 'file')
        payload.append('category', resource.category)
        payload.append('description', resource.description)
        payload.append('tags', JSON.stringify(tags))
        payload.append('file', resource.file)
      } else {
        payload = {
          title: resource.title.trim(),
          type: resource.type,
          category: resource.category,
          description: resource.description,
          ...(resource.type === 'procedure' ? { content: resource.content } : { url: resource.url }),
          tags,
        }
      }
      const response = await createDocument(id, payload)
      setDocuments((current) => [response.data, ...current])
    }
    setQueuedResources([])
  }

  const saveDraft = async (forSubmit = false) => {
    const validationMessage = validate(forSubmit)
    if (validationMessage) {
      setError(validationMessage)
      return ''
    }
    setSaving(true)
    setError('')
    try {
      const response = formId
        ? await handoverApi.updateHandover(formId, buildPayload())
        : await handoverApi.createHandover(buildPayload())
      const id = response.data._id
      setHandoverId(id)
      if (!formId) navigate(`/handovers/${id}/edit`, { replace: true })
      await syncTasks(id)
      await createQueuedResources(id)
      setCompletenessRefresh((value) => value + 1)
      if (!forSubmit) toast.success('Draft saved.')
      return id
    } catch (requestError) {
      const message = requestError.response?.data?.message || requestError.message || 'Could not save this handover.'
      setError(message)
      return ''
    } finally {
      setSaving(false)
    }
  }

  const submitHandover = async () => {
    const id = await saveDraft(true)
    if (!id) return
    try {
      const response = await handoverApi.submitHandover(id)
      if (response.warnings?.length) toast(`Submitted with ${response.warnings.length} completeness warning(s).`, { icon: '⚠️' })
      else toast.success('Handover submitted for review.')
      navigate(`/handovers/${id}`)
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not submit this handover.'))
    }
  }

  const deleteExistingDocument = async (document) => {
    try {
      await deleteDocument(document._id)
      setDocuments((current) => current.filter((item) => item._id !== document._id))
      toast.success('Resource deleted.')
      setCompletenessRefresh((value) => value + 1)
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, 'Could not delete this resource.'))
    }
  }

  const queueResource = () => {
    if (!resourceDraft.title.trim()) {
      setError('Enter a title for the resource.')
      return
    }
    if (resourceDraft.type === 'file' && !resourceDraft.file) {
      setError('Choose a file to upload.')
      return
    }
    if (resourceDraft.type === 'procedure' && !resourceDraft.content.trim()) {
      setError('Enter the procedure instructions.')
      return
    }
    if (resourceDraft.type === 'link' && !/^https?:\/\//i.test(resourceDraft.url)) {
      setError('Enter a complete link beginning with http:// or https://.')
      return
    }
    setQueuedResources((current) => [...current, { ...resourceDraft, id: crypto.randomUUID() }])
    setResourceDraft({ title: '', type: 'file', category: 'reference', description: '', content: '', url: '', file: null, tags: '' })
    setError('')
  }

  const next = () => {
    const message = validate(false)
    if (step === 0 && message) {
      setError(message)
      return
    }
    setError('')
    setStep((current) => Math.min(steps.length - 1, current + 1))
  }

  if (loadingRecord) return <Spinner label="Loading handover" />
  if (error && !formId) return <Alert variant="error" title="Handover unavailable">{error}<button type="button" onClick={() => navigate('/handovers')} className="ml-2 underline">Back to handovers</button></Alert>

  return (
    <div className="space-y-5">
      <header className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div><button type="button" onClick={() => navigate('/handovers')} className="mb-2 inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-primary-700"><ArrowLeft size={14} /> All handovers</button><h1 className="text-2xl font-bold tracking-tight text-slate-950">{heading}</h1><p className="mt-1 text-sm text-slate-500">Build a practical record your successor can use.</p></div>
        {formId && <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-600">Draft editor</span>}
      </header>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-5">
          <Card className="p-4 md:p-5">
            <ol className="grid grid-cols-4 gap-2 sm:grid-cols-7">
              {steps.map((label, index) => (
                <li key={label}>
                  <button type="button" onClick={() => { setStep(index); setError('') }} className={`flex w-full flex-col items-center gap-1.5 rounded-lg px-1 py-2 text-center text-[10px] font-medium sm:text-xs ${step === index ? 'bg-primary-50 text-primary-700' : index < step ? 'text-emerald-700 hover:bg-emerald-50' : 'text-slate-500 hover:bg-slate-50'}`} aria-current={step === index ? 'step' : undefined}>
                    <span className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${step === index ? 'bg-primary-600 text-white' : index < step ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>{index < step ? <Check size={14} /> : index + 1}</span>{label}
                  </button>
                </li>
              ))}
            </ol>
          </Card>

          {error && <Alert variant="error" title="Please check the form">{error}</Alert>}

          <Card>
            <div className="mb-5 border-b border-slate-100 pb-4"><p className="text-xs font-semibold uppercase tracking-wide text-primary-700">Step {step + 1} of {steps.length}</p><h2 className="mt-1 text-lg font-semibold text-slate-900">{sectionName}</h2></div>
            {step === 0 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Handover title" required maxLength={200} value={form.title} onChange={(event) => updateForm('title', event.target.value)} placeholder="e.g. Operations lead transition" />
                <Input label="Organization" required maxLength={120} value={form.organizationName} readOnly={Boolean(form.organization)} onChange={(event) => updateForm('organizationName', event.target.value)} helperText={form.organization ? 'Using your account organization.' : 'Enter the organization this handover belongs to.'} />
                <Input label="Department or team" required maxLength={120} value={form.department} onChange={(event) => updateForm('department', event.target.value)} placeholder="e.g. Engineering" />
                <div className="sm:col-span-2"><Textarea label="Handover description" required maxLength={5000} rows={4} value={form.description} onChange={(event) => updateForm('description', event.target.value)} placeholder="Summarize the role, transition, and context the next person needs." /></div>
              </div>
            )}

            {step === 1 && (
              <div className="grid gap-6 md:grid-cols-2">
                <section className="space-y-4">
                  <h3 className="text-sm font-semibold text-slate-800">Outgoing person</h3>
                  <Input label="Name" required value={form.outgoingPerson.name} onChange={(event) => updatePerson('name', event.target.value)} />
                  <Input label="Email" type="email" required value={form.outgoingPerson.email} onChange={(event) => updatePerson('email', event.target.value)} />
                  <Input label="Designation" value={form.outgoingPerson.designation} onChange={(event) => updatePerson('designation', event.target.value)} />
                  <Input label="Last working date" type="date" value={form.outgoingPerson.lastWorkingDate} onChange={(event) => updatePerson('lastWorkingDate', event.target.value)} />
                </section>
                <section className="space-y-4">
                  <h3 className="text-sm font-semibold text-slate-800">Successor</h3>
                  <div className="relative">
                    <Input label="Find registered successor" value={successorQuery} onChange={(event) => { setSuccessorQuery(event.target.value); updateSuccessor('user', ''); updateSuccessor('name', ''); updateSuccessor('email', ''); updateSuccessor('designation', '') }} placeholder="Search by name or email" autoComplete="off" helperText="A registered successor is required before submitting." />
                    {searchingUsers && <p className="mt-1 text-xs text-slate-500">Searching users…</p>}
                    {userMatches.length > 0 && <ul className="absolute z-20 mt-1 max-h-48 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">{userMatches.map((match) => <li key={match._id}><button type="button" onClick={() => { updateSuccessor('user', match._id); updateSuccessor('name', match.name); updateSuccessor('email', match.email); updateSuccessor('designation', match.designation || ''); setSuccessorQuery(match.name); setUserMatches([]) }} className="w-full px-3 py-2 text-left hover:bg-primary-50"><span className="block text-sm font-medium text-slate-800">{match.name}</span><span className="text-xs text-slate-500">{match.email}</span></button></li>)}</ul>}
                  </div>
                  {form.successor.user && <Alert variant="success">Selected: {form.successor.name} ({form.successor.email})</Alert>}
                  <Input label="Successor start date" type="date" value={form.successor.startDate} onChange={(event) => updateSuccessor('startDate', event.target.value)} />
                </section>
              </div>
            )}

            {step === 2 && <ResponsibilityList items={form.responsibilities} onChange={(items) => updateForm('responsibilities', items)} />}
            {step === 3 && (
              <div className="space-y-8">
                <section className="space-y-4">
                  <div className="flex items-center justify-between"><div><h3 className="font-semibold text-slate-900">Tasks</h3><p className="mt-1 text-xs text-slate-500">Assign ownership and deadlines for open work.</p></div><Button size="sm" variant="secondary" onClick={() => setTasks((current) => [...current, { ...makeRow(), title: '', description: '', priority: 'medium', deadline: '', assignedTo: '', assigneeName: '' }])}><FilePlus2 size={15} /> Add task</Button></div>
                  {tasks.map((task, index) => <TaskForm key={task._id || task.id} task={task} index={index} onChange={(updated) => setTasks((current) => current.map((item, itemIndex) => itemIndex === index ? updated : item))} onRemove={() => setTasks((current) => current.filter((_, itemIndex) => itemIndex !== index))} />)}
                  {!tasks.length && <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">No tasks added. You can add them now or later.</p>}
                </section>
                <section className="space-y-4 border-t border-slate-100 pt-6">
                  <div><h3 className="font-semibold text-slate-900">Upcoming deadlines</h3><p className="mt-1 text-xs text-slate-500">Record important dates not represented by a task.</p></div>
                  <DeadlineList items={form.upcomingDeadlines} onChange={(items) => updateForm('upcomingDeadlines', items)} />
                </section>
              </div>
            )}
            {step === 4 && (
              <div className="space-y-8">
                <section className="space-y-4"><div><h3 className="font-semibold text-slate-900">Key contacts</h3><p className="mt-1 text-xs text-slate-500">People the successor may need to reach.</p></div><ContactList items={form.contacts} onChange={(items) => updateForm('contacts', items)} /></section>
                <section className="space-y-4 border-t border-slate-100 pt-6"><div><h3 className="font-semibold text-slate-900">Dependencies</h3><p className="mt-1 text-xs text-slate-500">Systems, vendors, approvals, and team dependencies.</p></div><DependencyList items={form.dependencies} onChange={(items) => updateForm('dependencies', items)} /></section>
              </div>
            )}
            {step === 5 && (
              <div className="space-y-6">
                <section className="space-y-4">
                  <div><h3 className="font-semibold text-slate-900">Add a resource</h3><p className="mt-1 text-xs text-slate-500">Add a file, procedure, or trusted link to this handover.</p></div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input label="Title" value={resourceDraft.title} maxLength={200} onChange={(event) => setResourceDraft((current) => ({ ...current, title: event.target.value }))} />
                    <Select label="Type" value={resourceDraft.type} onChange={(event) => setResourceDraft((current) => ({ ...current, type: event.target.value, file: null }))}>
                      {['file', 'procedure', 'link'].map((value) => <option key={value} value={value}>{value}</option>)}
                    </Select>
                    <Select label="Category" value={resourceDraft.category} onChange={(event) => setResourceDraft((current) => ({ ...current, category: event.target.value }))}>
                      {categories.map((value) => <option key={value} value={value}>{value.replace('-', ' ')}</option>)}
                    </Select>
                    <Input label="Tags (comma separated)" value={resourceDraft.tags} onChange={(event) => setResourceDraft((current) => ({ ...current, tags: event.target.value }))} placeholder="onboarding, process" />
                    <div className="sm:col-span-2"><Textarea label="Description" rows={2} maxLength={2000} value={resourceDraft.description} onChange={(event) => setResourceDraft((current) => ({ ...current, description: event.target.value }))} /></div>
                    {resourceDraft.type === 'file' && <div className="sm:col-span-2"><Input label="Choose file" type="file" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.xlsx,.txt" onChange={(event) => setResourceDraft((current) => ({ ...current, file: event.target.files?.[0] || null }))} helperText="Maximum size and allowed formats are checked by the server." /></div>}
                    {resourceDraft.type === 'procedure' && <div className="sm:col-span-2"><Textarea label="Procedure instructions" rows={5} maxLength={20000} value={resourceDraft.content} onChange={(event) => setResourceDraft((current) => ({ ...current, content: event.target.value }))} /></div>}
                    {resourceDraft.type === 'link' && <div className="sm:col-span-2"><Input label="Resource URL" type="url" value={resourceDraft.url} onChange={(event) => setResourceDraft((current) => ({ ...current, url: event.target.value }))} placeholder="https://" /></div>}
                  </div>
                  <Button size="sm" variant="secondary" onClick={queueResource}><FilePlus2 size={15} /> Add resource to draft</Button>
                  {queuedResources.length > 0 && <ul className="space-y-2">{queuedResources.map((item) => <li key={item.id} className="flex items-center justify-between rounded-lg bg-primary-50 px-3 py-2 text-sm text-primary-800"><span className="truncate">{item.title} <span className="text-xs">({item.type})</span></span><button type="button" onClick={() => setQueuedResources((current) => current.filter((resource) => resource.id !== item.id))} className="ml-3 text-xs font-semibold">Remove</button></li>)}</ul>}
                </section>
                <section className="space-y-3 border-t border-slate-100 pt-6"><div><h3 className="font-semibold text-slate-900">Attached resources</h3><p className="mt-1 text-xs text-slate-500">Resources already saved to this handover.</p></div><DocumentList documents={documents} canDelete={Boolean(formId)} onDelete={deleteExistingDocument} /></section>
                <Textarea label="Notes and instructions" rows={5} maxLength={10000} helperText="Add practical guidance, decisions, or context (30+ characters improves completeness)." value={form.notes} onChange={(event) => updateForm('notes', event.target.value)} />
              </div>
            )}
            {step === 6 && (
              <div className="space-y-5">
                <Alert variant="info" title="Review before submitting">You can save this as a draft and return later. A registered successor is required to submit it for review.</Alert>
                <dl className="grid gap-4 sm:grid-cols-2">
                  {[
                    ['Title', form.title],
                    ['Organization', form.organizationName],
                    ['Department', form.department],
                    ['Outgoing person', `${form.outgoingPerson.name} · ${form.outgoingPerson.email}`],
                    ['Successor', form.successor.user ? `${form.successor.name} · ${form.successor.email}` : 'Not selected'],
                    ['Responsibilities', form.responsibilities.length],
                    ['Tasks', tasks.length],
                    ['Contacts', form.contacts.length],
                    ['Dependencies', form.dependencies.length],
                    ['Upcoming deadlines', form.upcomingDeadlines.length],
                    ['Saved resources', documents.length],
                    ['Resources to add', queuedResources.length],
                  ].map(([label, value]) => <div key={label} className="rounded-lg bg-slate-50 p-3"><dt className="text-xs font-medium text-slate-500">{label}</dt><dd className="mt-1 break-words text-sm font-semibold text-slate-800">{value || '—'}</dd></div>)}
                </dl>
                <div><h3 className="text-sm font-semibold text-slate-800">Description</h3><p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-600">{form.description || 'No description yet.'}</p></div>
              </div>
            )}
          </Card>

          <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur">
            <Button variant="secondary" disabled={step === 0 || saving} onClick={() => setStep((current) => Math.max(0, current - 1))}><ArrowLeft size={16} /> Back</Button>
            <div className="ml-auto flex flex-wrap justify-end gap-2">
              <Button variant="secondary" loading={saving} onClick={() => saveDraft(false)}><Save size={15} /> Save draft</Button>
              {step < steps.length - 1 ? <Button onClick={next}>Next <ArrowRight size={16} /></Button> : <Button loading={saving} onClick={submitHandover}><Send size={15} /> Submit for review</Button>}
            </div>
          </div>
        </div>

        <aside className="xl:sticky xl:top-24">
          <CompletenessPanel handoverId={formId} refreshKey={completenessRefresh} />
        </aside>
      </div>
    </div>
  )
}
