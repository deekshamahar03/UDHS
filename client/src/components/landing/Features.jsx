// Explains the main handover capabilities without relying on fabricated metrics.
import { AlertTriangle, BookOpen, CheckSquare, GitBranch, ListChecks, ShieldCheck } from 'lucide-react'

const features = [
  { icon: ListChecks, title: 'A repeatable handover', body: 'Guide every transition through the same clear sections, from responsibilities to review.' },
  { icon: AlertTriangle, title: 'Spot missing information', body: 'A completeness check highlights gaps before a handover is sent to its successor.' },
  { icon: CheckSquare, title: 'Keep tasks accountable', body: 'Assign owners, priorities, and deadlines so important work does not disappear in a transition.' },
  { icon: BookOpen, title: 'Keep resources together', body: 'Attach documents, links, and practical procedures to the handover they support.' },
  { icon: GitBranch, title: 'Make dependencies visible', body: 'Record key contacts, access steps, and work that depends on another person or team.' },
  { icon: ShieldCheck, title: 'Review with the right people', body: 'Successors can review and accept a submitted handover, while access stays role-aware.' },
]

export default function Features() {
  return (
    <section id="features" className="scroll-mt-24 bg-white py-20 md:py-24">
      <div className="mx-auto max-w-content px-5 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary-700">One connected workflow</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Everything a successor needs to continue</h2>
          <p className="mt-4 text-base leading-7 text-slate-600">Move beyond scattered notes. UDHS brings the context, ownership, and next steps into one place.</p>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, body }) => (
            <article key={title} className="rounded-xl border border-slate-200 bg-white p-6 transition hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-md">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary-50 text-primary-700"><Icon size={21} aria-hidden="true" /></span>
              <h3 className="mt-5 text-base font-semibold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
