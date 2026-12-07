// Introduces the handover workflow and previews the workspace visually.
import { ArrowRight, Check, CircleHelp, FileText, ListChecks, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-b from-primary-50/70 via-white to-white">
      <div className="pointer-events-none absolute -right-36 -top-20 -z-10 h-[520px] w-[520px] rounded-full bg-primary-200/30 blur-3xl" />
      <div className="mx-auto grid max-w-content items-center gap-14 px-5 pb-20 pt-16 md:pb-24 md:pt-24 lg:grid-cols-[0.95fr_1.05fr] lg:gap-10 lg:px-8 lg:pb-28">
        <div className="max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary-100 bg-white/80 px-3 py-1.5 text-xs font-semibold text-primary-700 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> Knowledge continuity for every team
          </div>
          <h1 className="text-4xl font-bold leading-[1.08] tracking-[-0.04em] text-slate-950 sm:text-5xl lg:text-[3.65rem]">
            Never lose knowledge when people <span className="text-primary-600">move on.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 md:text-lg md:leading-8">
            Give every transition a clear plan. Capture responsibilities, pending work, key contacts, and resources in one structured handover.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/register" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700">
              Get started free <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link to="/login" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50">
              Log in to your workspace
            </Link>
          </div>
          <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-500">
            {['Structured handovers', 'Clear ownership', 'Missing-info checks'].map((text) => <span key={text} className="inline-flex items-center gap-1.5"><Check size={14} className="text-emerald-600" />{text}</span>)}
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-[600px]">
          <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-primary-100/70 to-sky-50 blur-2xl" />
          <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_24px_70px_-24px_rgba(37,99,235,0.28)]">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary-50 text-primary-700"><ListChecks size={17} /></span>
                <div><p className="text-xs font-semibold text-slate-900">Handover workspace</p><p className="text-[11px] text-slate-400">A clearer transition, step by step</p></div>
              </div>
              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-semibold text-amber-700">In review</span>
            </div>
            <div className="grid gap-4 p-5 sm:grid-cols-[1fr_150px]">
              <div>
                <div className="mb-4 h-3 w-36 rounded-full bg-slate-200" />
                <div className="space-y-2.5">
                  {[
                    ['Responsibilities', <Check size={13} />],
                    ['Tasks and deadlines', <Check size={13} />],
                    ['Contacts and dependencies', <CircleHelp size={13} />],
                    ['Documents and notes', <FileText size={13} />],
                  ].map(([label, icon], index) => (
                    <div key={label} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2.5">
                      <span className="text-[11px] font-medium text-slate-600">{label}</span>
                      <span className={index === 2 ? 'text-amber-500' : 'text-emerald-500'}>{icon}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 p-4 text-center">
                <div className="mx-auto grid h-20 w-20 place-items-center rounded-full border-[7px] border-primary-100 border-t-primary-600">
                  <span className="text-xs font-bold text-slate-700">Ready</span>
                </div>
                <p className="mt-3 text-[11px] font-semibold text-slate-700">Completeness</p>
                <p className="mt-1 text-[10px] leading-4 text-slate-400">See what still needs attention</p>
              </div>
            </div>
            <div className="flex items-center gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-3">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-primary-100 text-primary-700"><ShieldCheck size={14} /></span>
              <p className="text-[10px] text-slate-500">The right people can review, accept, and keep work moving.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
