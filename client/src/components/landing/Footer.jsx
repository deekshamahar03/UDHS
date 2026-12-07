// Provides public footer links and the product's short purpose statement.
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="mx-auto flex max-w-content flex-col gap-6 px-5 py-8 sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <div>
          <Link to="/" className="text-sm font-bold text-slate-900">UDHS</Link>
          <p className="mt-1 max-w-md text-xs leading-5 text-slate-500">A structured way to transfer responsibilities, knowledge, and ongoing work.</p>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <Link to="/login" className="font-medium text-slate-600 hover:text-primary-700">Log in</Link>
          <Link to="/register" className="inline-flex items-center gap-1 font-semibold text-primary-700 hover:text-primary-800">Create account <ArrowUpRight size={15} /></Link>
        </div>
        <p className="text-xs text-slate-400">© {new Date().getFullYear()} UDHS</p>
      </div>
    </footer>
  )
}
