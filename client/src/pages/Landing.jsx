// Composes the public marketing sections described in the UI guide.
import { Link } from 'react-router-dom'
import Benefits, { AudienceRow } from '../components/landing/Benefits'
import Features from '../components/landing/Features'
import Footer from '../components/landing/Footer'
import Hero from '../components/landing/Hero'
import HowItWorks from '../components/landing/HowItWorks'
import Navbar from '../components/landing/Navbar'

export default function Landing() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <AudienceRow />
        <section className="bg-white py-16 md:py-20">
          <div className="mx-auto grid max-w-content gap-10 px-5 lg:grid-cols-[0.75fr_1.25fr] lg:items-center lg:px-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary-700">The challenge</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">A role can change hands. The knowledge should not disappear.</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                ['Scattered details', 'Notes, links, and decisions often live in different places.'],
                ['Unclear next steps', 'Pending work can lose its owner during a transition.'],
                ['Missed context', 'A successor may not know what to ask until it is too late.'],
              ].map(([title, body]) => <article key={title} className="rounded-xl border border-slate-200 p-5"><h3 className="text-sm font-semibold text-slate-900">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{body}</p></article>)}
            </div>
          </div>
        </section>
        <Features />
        <HowItWorks />
        <Benefits />
        <section className="bg-primary-700 px-5 py-14 text-white md:py-16">
          <div className="mx-auto flex max-w-content flex-col gap-6 md:flex-row md:items-center md:justify-between lg:px-8">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Make the next handover your clearest one yet.</h2>
              <p className="mt-2 text-sm leading-6 text-primary-100">Start a shared, reviewable record for the work that matters.</p>
            </div>
            <Link to="/register" className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg bg-white px-5 text-sm font-semibold text-primary-700 transition hover:bg-primary-50">Create your account</Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
