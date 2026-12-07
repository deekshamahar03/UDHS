// Creates a member account and optionally joins or creates an organization.
import { useState } from 'react'
import { ArrowLeft, Eye, EyeOff } from 'lucide-react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Select from '../components/ui/Select'
import Spinner from '../components/ui/Spinner'
import { getErrorMessage } from '../utils/format'

const organizationTypes = [
  ['company', 'Company'],
  ['college', 'College'],
  ['club', 'Club'],
  ['ngo', 'NGO'],
  ['startup', 'Startup'],
  ['government', 'Government'],
  ['other', 'Other'],
]

export default function Register() {
  const { user, loading: sessionLoading, register } = useAuth()
  const [form, setForm] = useState({ name: '', email: '', password: '', organizationName: '', organizationType: 'company' })
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  if (sessionLoading) return <Spinner fullPage label="Loading your account" />
  if (user) return <Navigate to="/dashboard" replace />

  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }))
  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const { organizationName, ...details } = form
      await register({
        ...details,
        organizationName: organizationName.trim() || undefined,
        organizationType: organizationName.trim() ? form.organizationType : undefined,
      })
      toast.success('Your account is ready.')
      navigate('/dashboard', { replace: true })
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not create your account. Please try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-[0.9fr_1.1fr]">
      <section className="hidden flex-col justify-between bg-gradient-to-br from-primary-800 via-primary-700 to-blue-500 p-10 text-white lg:flex xl:p-14">
        <Link to="/" className="flex items-center gap-2 text-sm font-bold"><span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15 text-lg">U</span> UDHS</Link>
        <div className="max-w-lg">
          <p className="text-sm font-semibold text-primary-100">Start with a clear handover</p>
          <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight">Make good work easier to continue.</h1>
          <p className="mt-5 text-base leading-7 text-blue-100">Create a workspace for responsibilities, open tasks, trusted contacts, and the knowledge your successor needs.</p>
        </div>
        <p className="text-xs text-blue-100/80">Universal Digital Handover System</p>
      </section>
      <section className="flex items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-800 lg:hidden"><ArrowLeft size={16} /> Back to home</Link>
          <div className="mb-6">
            <p className="text-sm font-semibold text-primary-700">Create account</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Get started with UDHS</h2>
            <p className="mt-2 text-sm text-slate-500">Set up your member account. You can invite your team later.</p>
          </div>
          {error && <Alert variant="error" title="Registration failed" className="mb-5">{error}</Alert>}
          <form onSubmit={submit} className="space-y-4">
            <Input label="Full name" autoComplete="name" required minLength={2} maxLength={80} value={form.name} onChange={update('name')} placeholder="Your name" />
            <Input label="Email address" type="email" autoComplete="email" required value={form.email} onChange={update('email')} placeholder="you@organization.com" />
            <div className="relative">
              <Input label="Password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" required minLength={8} value={form.password} onChange={update('password')} helperText="At least 8 characters, including a letter and a number." />
              <button type="button" className="absolute right-2 top-8 grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            <Input label="Organization name (optional)" maxLength={120} value={form.organizationName} onChange={update('organizationName')} placeholder="Your team or organization" />
            {form.organizationName.trim() && (
              <Select label="Organization type" value={form.organizationType} onChange={update('organizationType')}>
                {organizationTypes.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </Select>
            )}
            <Button type="submit" className="w-full" size="lg" loading={submitting}>Create account</Button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-500">Already have an account? <Link to="/login" className="font-semibold text-primary-700 hover:text-primary-800">Sign in</Link></p>
        </div>
      </section>
    </main>
  )
}
