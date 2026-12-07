// Defines the public and authenticated route trees.
import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import DashboardLayout from './layouts/DashboardLayout'
import PublicLayout from './layouts/PublicLayout'
import ProtectedRoute from './routes/ProtectedRoute'
import RoleRoute from './routes/RoleRoute'
import Spinner from './components/ui/Spinner'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const HandoverDetail = lazy(() => import('./pages/HandoverDetail'))
const HandoverList = lazy(() => import('./pages/HandoverList'))
const HandoverForm = lazy(() => import('./components/handover/HandoverForm'))
const Landing = lazy(() => import('./pages/Landing'))
const Login = lazy(() => import('./pages/Login'))
const MyTasks = lazy(() => import('./pages/MyTasks'))
const KnowledgeBase = lazy(() => import('./pages/KnowledgeBase'))
const Notifications = lazy(() => import('./pages/Notifications'))
const Profile = lazy(() => import('./pages/Profile'))
const NotFound = lazy(() => import('./pages/NotFound'))
const Register = lazy(() => import('./pages/Register'))
const AdminOverview = lazy(() => import('./pages/admin/AdminOverview'))
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'))
const AdminHandovers = lazy(() => import('./pages/admin/AdminHandovers'))
const AdminActivity = lazy(() => import('./pages/admin/AdminActivity'))

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
        <Suspense fallback={<Spinner fullPage label="Loading page" />}>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route index element={<Landing />} />
              <Route path="login" element={<Login />} />
              <Route path="register" element={<Register />} />
            </Route>
            <Route element={<ProtectedRoute />}>
              <Route element={<DashboardLayout />}>
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="handovers" element={<HandoverList />} />
                <Route path="handovers/new" element={<HandoverForm />} />
                <Route path="handovers/:id/edit" element={<HandoverForm />} />
                <Route path="handovers/:id" element={<HandoverDetail />} />
                <Route path="tasks" element={<MyTasks />} />
                <Route path="knowledge" element={<KnowledgeBase />} />
                <Route path="notifications" element={<Notifications />} />
                <Route path="profile" element={<Profile />} />
              </Route>
              <Route element={<RoleRoute roles={['admin']} />}>
                <Route path="admin" element={<DashboardLayout />}>
                  <Route index element={<AdminOverview />} />
                  <Route path="users" element={<AdminUsers />} />
                  <Route path="handovers" element={<AdminHandovers />} />
                  <Route path="activity" element={<AdminActivity />} />
                </Route>
              </Route>
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  )
}
