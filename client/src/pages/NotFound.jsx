// Shows a friendly 404 page with a safe route back into the application.
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function NotFound() {
  const { user } = useAuth()
  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-5">
      <div className="max-w-md text-center">
        <p className="text-sm font-bold uppercase tracking-widest text-primary-700">404 · Page not found</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">This page is not here</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">The address may have changed, or the page may no longer be available.</p>
        <Link to={user ? '/dashboard' : '/'} className="mt-6 inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary-600 px-4 text-sm font-semibold text-white hover:bg-primary-700"><ArrowLeft size={16} /> {user ? 'Back to dashboard' : 'Back to home'}</Link>
      </div>
    </main>
  )
}
