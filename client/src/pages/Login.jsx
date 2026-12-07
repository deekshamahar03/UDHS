// Authenticates users and returns them to their original destination.
import { useState } from 'react'
import { ArrowLeft, Eye, EyeOff, KeyRound, ShieldCheck } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Spinner from '../components/ui/Spinner'
import { getErrorMessage } from '../utils/format'

export default function Login() {
  const { user, loading: sessionLoading, login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const location = useLocation()
  const navigate = useNavigate()

  if (sessionLoading) return <Spinner fullPage label="Loading your account" />
  if (user) return <Navigate to="/dashboard" replace />

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await login({ email: email.trim(), password })
      toast.success('Welcome back.')
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true })
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not sign in. Please try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-[0.9fr_1.1fr]">
      <section className="hidden flex-col justify-between bg-gradient-to-br from-primary-800 via-primary-700 to-blue-500 p-10 text-white lg:flex xl:p-14">
        <Link to="/" className="flex items-center gap-2 text-sm font-bold"><span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15 text-lg">U</span> UDHS</Link>
        <div className="max-w-lg">
          <p className="text-sm font-semibold text-primary-100">Welcome back</p>
          <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight">Keep knowledge moving forward.</h1>
          <p className="mt-5 text-base leading-7 text-blue-100">Pick up where your team left off. Review handovers, check deadlines, and keep responsibilities clear.</p>
          <div className="mt-8 space-y-3 text-sm text-blue-50">
            <p className="flex items-center gap-2"><ShieldCheck size={17} /> Role-aware workspace access</p>
            <p className="flex items-center gap-2"><KeyRound size={17} /> Secure sign-in for your organization</p>
          </div>
        </div>
        <p className="text-xs text-blue-100/80">Universal Digital Handover System</p>
      </section>
      <section className="flex items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-800 lg:hidden"><ArrowLeft size={16} /> Back to home</Link>
          <div className="mb-8">
            <p className="text-sm font-semibold text-primary-700">Sign in</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Welcome back</h2>
            <p className="mt-2 text-sm text-slate-500">Enter your account details to continue.</p>
          </div>
          {error && <Alert variant="error" title="Sign-in failed" className="mb-5">{error}</Alert>}
          <form onSubmit={submit} className="space-y-5">
            <Input label="Email address" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@organization.com" />
            <div>
              <div className="relative">
                <Input label="Password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" />
                <button type="button" className="absolute right-2 top-8 grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>
            <Button type="submit" className="w-full" size="lg" loading={submitting}>Sign in</Button>
          </form>
          <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold text-slate-700">Local demo account</p>
            <p className="mt-1 text-xs text-slate-500">admin@udhs.com · Password@123</p>
          </div>
          <p className="mt-6 text-center text-sm text-slate-500">New to UDHS? <Link to="/register" className="font-semibold text-primary-700 hover:text-primary-800">Create an account</Link></p>
        </div>
      </section>
    </main>
  )
}
