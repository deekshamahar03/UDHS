// Updates the signed-in user's profile and password through authenticated APIs.
import { useState } from 'react'
import { KeyRound, UserRound } from 'lucide-react'
import toast from 'react-hot-toast'
import { changePassword, updateProfile } from '../api/authApi'
import { useAuth } from '../context/AuthContext'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import { getErrorMessage } from '../utils/format'

export default function Profile() {
  const { user, refreshSession } = useAuth()
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', department: user?.department || '', designation: user?.designation || '' })
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' })
  const [profileSaving, setProfileSaving] = useState(false)
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [profileError, setProfileError] = useState('')
  const [passwordError, setPasswordError] = useState('')

  const updateField = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }))
  const updatePassword = (field) => (event) => setPasswordForm((current) => ({ ...current, [field]: event.target.value }))

  const saveProfile = async (event) => {
    event.preventDefault()
    setProfileSaving(true)
    setProfileError('')
    try {
      await updateProfile(form)
      await refreshSession()
      toast.success('Profile updated.')
    } catch (error) {
      setProfileError(getErrorMessage(error, 'Could not update your profile.'))
    } finally {
      setProfileSaving(false)
    }
  }

  const savePassword = async (event) => {
    event.preventDefault()
    setPasswordSaving(true)
    setPasswordError('')
    try {
      await changePassword(passwordForm)
      setPasswordForm({ currentPassword: '', newPassword: '' })
      toast.success('Password changed.')
    } catch (error) {
      setPasswordError(getErrorMessage(error, 'Could not change your password.'))
    } finally {
      setPasswordSaving(false)
    }
  }

  return (
    <div className="space-y-5">
      <header><p className="text-sm text-slate-500">Manage your account details and sign-in security.</p><h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">Profile</h1></header>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(300px,0.7fr)]">
        <Card>
          <div className="mb-5 flex items-center gap-3"><span className="rounded-lg bg-primary-50 p-2.5 text-primary-700"><UserRound size={19} /></span><div><h2 className="font-semibold text-slate-900">Personal details</h2><p className="text-xs text-slate-500">Your account and organization information.</p></div></div>
          {profileError && <Alert variant="error" className="mb-4">{profileError}</Alert>}
          <form className="space-y-4" onSubmit={saveProfile}>
            <Input label="Full name" required minLength={2} maxLength={80} value={form.name} onChange={updateField('name')} />
            <Input label="Email address" type="email" value={user?.email || ''} disabled helperText="Email address changes are managed by an administrator." />
            <Input label="Phone" type="tel" maxLength={30} value={form.phone} onChange={updateField('phone')} />
            <div className="grid gap-4 sm:grid-cols-2"><Input label="Department" maxLength={100} value={form.department} onChange={updateField('department')} /><Input label="Designation" maxLength={100} value={form.designation} onChange={updateField('designation')} /></div>
            <div className="grid gap-4 sm:grid-cols-2"><Input label="Organization" value={user?.organization?.name || 'Not set'} disabled /><Input label="Account role" value={user?.role || ''} disabled /></div>
            <div className="flex justify-end pt-2"><Button type="submit" loading={profileSaving}>Save profile</Button></div>
          </form>
        </Card>
        <Card>
          <div className="mb-5 flex items-center gap-3"><span className="rounded-lg bg-amber-50 p-2.5 text-amber-700"><KeyRound size={19} /></span><div><h2 className="font-semibold text-slate-900">Change password</h2><p className="text-xs text-slate-500">Use a password with at least 8 characters.</p></div></div>
          {passwordError && <Alert variant="error" className="mb-4">{passwordError}</Alert>}
          <form className="space-y-4" onSubmit={savePassword}>
            <Input label="Current password" type="password" autoComplete="current-password" required value={passwordForm.currentPassword} onChange={updatePassword('currentPassword')} />
            <Input label="New password" type="password" autoComplete="new-password" minLength={8} required value={passwordForm.newPassword} onChange={updatePassword('newPassword')} helperText="Include at least one letter and one number." />
            <Button type="submit" variant="secondary" loading={passwordSaving} className="w-full">Update password</Button>
          </form>
        </Card>
      </div>
    </div>
  )
}
