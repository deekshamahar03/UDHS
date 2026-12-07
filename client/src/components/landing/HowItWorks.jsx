// Summarizes the four-step handover lifecycle.
import { ArrowRight, CheckCircle2, FilePlus2, Send, UserRoundCheck } from 'lucide-react'

const steps = [
  { icon: FilePlus2, title: 'Create', body: 'Capture the role, responsibilities, key knowledge, and open work.' },
  { icon: Send, title: 'Assign', body: 'Choose a successor and send the handover for review.' },
  { icon: UserRoundCheck, title: 'Review', body: 'The successor checks the details and accepts or requests changes.' },
  { icon: CheckCircle2, title: 'Continue', body: 'Track the remaining tasks and complete the transition with confidence.' },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-24 bg-slate-50 py-20 md:py-24">
      <div className="mx-auto max-w-content px-5 lg:px-8">
        <div className="max-w-xl">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary-700">A simple process</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Make every transition easier to follow</h2>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ icon: Icon, title, body }, index) => (
            <article key={title} className="relative rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary-50 text-primary-700"><Icon size={19} aria-hidden="true" /></span>
                <span className="text-xs font-bold text-slate-300">0{index + 1}</span>
              </div>
              <h3 className="mt-5 text-sm font-semibold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
              {index < steps.length - 1 && <ArrowRight className="absolute -right-4 top-1/2 z-10 hidden -translate-y-1/2 text-slate-300 lg:block" size={20} aria-hidden="true" />}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
