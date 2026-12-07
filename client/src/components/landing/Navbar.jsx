// Provides responsive public navigation and primary account actions.
import { useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { Link } from 'react-router-dom'

const links = [
  ['How it works', '#how-it-works'],
  ['Features', '#features'],
  ['Who it helps', '#audiences'],
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl">
      <nav className="mx-auto flex h-[72px] max-w-content items-center justify-between px-5 lg:px-8" aria-label="Public navigation">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary-600 text-lg font-bold text-white shadow-sm">U</span>
          <span className="text-sm font-bold tracking-tight text-slate-900">UDHS</span>
        </Link>
        <div className="hidden items-center gap-8 md:flex">
          {links.map(([label, href]) => <a key={href} href={href} className="text-sm font-medium text-slate-600 transition hover:text-primary-700">{label}</a>)}
        </div>
        <div className="hidden items-center gap-3 md:flex">
          <Link to="/login" className="rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100">Log in</Link>
          <Link to="/register" className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700">
            Get started <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <button type="button" className="grid h-10 w-10 place-items-center rounded-lg text-slate-700 hover:bg-slate-100 md:hidden" onClick={() => setOpen((value) => !value)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>
      {open && (
        <div className="border-t border-slate-100 bg-white px-5 py-4 md:hidden">
          <div className="mx-auto flex max-w-content flex-col gap-1">
            {links.map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">{label}</a>)}
            <Link to="/login" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Log in</Link>
            <Link to="/register" onClick={() => setOpen(false)} className="mt-1 rounded-lg bg-primary-600 px-3 py-2.5 text-center text-sm font-semibold text-white">Create an account</Link>
          </div>
        </div>
      )}
    </header>
  )
}
