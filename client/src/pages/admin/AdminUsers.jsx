// Provides administrator account search, role, activation, and CRUD controls.
import { useCallback, useEffect, useState } from 'react'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { createAdminUser, deleteAdminUser, getAdminUsers, updateAdminUser } from '../../api/adminApi'
import { getOrganizations } from '../../api/userApi'
import Alert from '../../components/ui/Alert'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import DataTable from '../../components/ui/DataTable'
import Input from '../../components/ui/Input'
import Modal from '../../components/ui/Modal'
import Pagination from '../../components/ui/Pagination'
import Select from '../../components/ui/Select'
import { getErrorMessage } from '../../utils/format'

const emptyForm = { name: '', email: '', password: '', role: 'member', organization: '', department: '', designation: '', phone: '' }

export default function AdminUsers() {
  const [result, setResult] = useState({ data: [], pagination: { page: 1, pages: 0, total: 0 } })
  const [organizations, setOrganizations] = useState([])
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [isActive, setIsActive] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [actionError, setActionError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [usersResponse, organizationsResponse] = await Promise.all([
        getAdminUsers({ page, limit: 10, ...(search.trim() ? { search: search.trim() } : {}), ...(role ? { role } : {}), ...(isActive ? { isActive } : {}) }),
        getOrganizations(),
      ])
      setResult(usersResponse)
      setOrganizations(organizationsResponse.data)
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not load users.'))
    } finally {
      setLoading(false)
    }
  }, [page, search, role, isActive])

  useEffect(() => { const timer = window.setTimeout(load, 200); return () => window.clearTimeout(timer) }, [load])

  const startCreate = () => { setEditing(null); setForm(emptyForm); setActionError(''); setModalOpen(true) }
  const startEdit = (user) => {
    setEditing(user)
    setForm({ name: user.name, email: user.email, password: '', role: user.role, organization: user.organization?._id || '', department: '', designation: '', phone: '' })
    setActionError('')
    setModalOpen(true)
  }
  const setField = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }))

  const save = async (event) => {
    event.preventDefault()
    setSaving(true)
    setActionError('')
    try {
      if (editing) await updateAdminUser(editing._id, { name: form.name, role: form.role, organization: form.organization })
      else {
        await createAdminUser({
          name: form.name, email: form.email, password: form.password, role: form.role,
          ...(form.organization ? { organization: form.organization } : {}),
          ...(form.department ? { department: form.department } : {}),
          ...(form.designation ? { designation: form.designation } : {}),
          ...(form.phone ? { phone: form.phone } : {}),
        })
      }
      toast.success(editing ? 'User updated.' : 'User created.')
      setModalOpen(false)
      await load()
    } catch (requestError) {
      setActionError(getErrorMessage(requestError, 'Could not save this user.'))
    } finally {
      setSaving(false)
    }
  }

  const toggleActive = async (user) => {
    try {
      await updateAdminUser(user._id, { isActive: !user.isActive })
      toast.success(user.isActive ? 'User deactivated.' : 'User activated.')
      await load()
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, 'Could not update account status.'))
    }
  }
  const remove = async () => {
    await deleteAdminUser(deleteTarget._id)
    toast.success('User deleted.')
    setDeleteTarget(null)
    await load()
  }

  const columns = [
    { key: 'name', label: 'User', render: (user) => <div><p className="font-semibold text-slate-800">{user.name}</p><p className="text-xs text-slate-500">{user.email}</p></div> },
    { key: 'organization', label: 'Organization', render: (user) => user.organization?.name || '—' },
    { key: 'role', label: 'Role', render: (user) => <Badge value={user.role} /> },
    { key: 'isActive', label: 'Status', render: (user) => <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${user.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>{user.isActive ? 'Active' : 'Inactive'}</span> },
    { key: 'actions', label: 'Actions', render: (user) => <div className="flex gap-1"><button type="button" onClick={() => startEdit(user)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label={`Edit ${user.name}`}><Pencil size={15} /></button><button type="button" onClick={() => toggleActive(user)} className="rounded-lg px-2 text-xs font-semibold text-primary-700 hover:bg-primary-50">{user.isActive ? 'Deactivate' : 'Activate'}</button><button type="button" onClick={() => setDeleteTarget(user)} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label={`Delete ${user.name}`}><Trash2 size={15} /></button></div> },
  ]

  return (
    <div className="space-y-5">
      <header className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><p className="text-sm text-slate-500">Manage user accounts and permissions.</p><h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">Users</h1></div><Button onClick={startCreate}><Plus size={16} /> Create user</Button></header>
      <Card className="p-0">
        <div className="grid gap-3 p-4 md:grid-cols-[1fr_180px_180px]">
          <div className="relative"><Search size={16} className="absolute left-3 top-[38px] text-slate-400" /><Input label="Search users" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} placeholder="Name or email" className="pl-9" /></div>
          <Select label="Role" value={role} onChange={(event) => { setRole(event.target.value); setPage(1) }}><option value="">All roles</option>{['admin', 'manager', 'member'].map((value) => <option key={value} value={value}>{value}</option>)}</Select>
          <Select label="Account status" value={isActive} onChange={(event) => { setIsActive(event.target.value); setPage(1) }}><option value="">All accounts</option><option value="true">Active</option><option value="false">Inactive</option></Select>
        </div>
        {error && <div className="px-4 pb-4"><Alert variant="error">{error}</Alert></div>}
        <DataTable columns={columns} rows={result.data} loading={loading} error={error} onRetry={load} emptyTitle="No users found" />
        <Pagination page={result.pagination.page || page} pages={result.pagination.pages} total={result.pagination.total} onChange={setPage} />
      </Card>
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit user' : 'Create user'} size="lg">
        <form className="space-y-4" onSubmit={save}>
          {actionError && <Alert variant="error">{actionError}</Alert>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Full name" required minLength={2} maxLength={80} value={form.name} onChange={setField('name')} />
            <Input label="Email address" type="email" required disabled={Boolean(editing)} value={form.email} onChange={setField('email')} />
            {!editing && <Input label="Temporary password" type="password" required minLength={8} value={form.password} onChange={setField('password')} helperText="At least 8 characters, including a letter and a number." />}
            <Select label="Role" value={form.role} onChange={setField('role')}>{['admin', 'manager', 'member'].map((value) => <option key={value} value={value}>{value}</option>)}</Select>
            <Select label="Organization" value={form.organization} onChange={setField('organization')}><option value="">No organization</option>{organizations.map((org) => <option key={org._id} value={org._id}>{org.name}</option>)}</Select>
            {!editing && <><Input label="Department" maxLength={100} value={form.department} onChange={setField('department')} /><Input label="Designation" maxLength={100} value={form.designation} onChange={setField('designation')} /><Input label="Phone" maxLength={30} value={form.phone} onChange={setField('phone')} /></>}
          </div>
          <div className="flex justify-end gap-3 pt-2"><Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button><Button type="submit" loading={saving}>{editing ? 'Save changes' : 'Create user'}</Button></div>
        </form>
      </Modal>
      <ConfirmDialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} onConfirm={remove} title="Delete user?" message={`The account for ${deleteTarget?.name || ''} will be permanently deleted.`} />
    </div>
  )
}
