// Restricts nested routes to signed-in users and preserves the requested path.
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'

export default function ProtectedRoute() {
  const { user, loading, sessionError, refreshSession } = useAuth()
  const location = useLocation()

  if (loading) return <Spinner fullPage label="Checking your session" />
  if (sessionError) {
    return (
      <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-4 px-5">
        <Alert variant="error" title="Unable to connect">{sessionError}</Alert>
        <Button onClick={refreshSession}>Try again</Button>
      </main>
    )
  }
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  return <Outlet />
}
