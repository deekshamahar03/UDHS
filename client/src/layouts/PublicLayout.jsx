// Provides the minimal shared container for public and authentication pages.
import { Outlet } from 'react-router-dom'

export default function PublicLayout() {
  return <div className="min-h-screen bg-white"><Outlet /></div>
}
