// Highlights practical outcomes for common team and organization types.
const audiences = ['Companies', 'Colleges', 'Clubs', 'NGOs', 'Startups', 'Public teams']

export function AudienceRow() {
  return (
    <section id="audiences" className="border-y border-slate-100 bg-white py-8">
      <div className="mx-auto flex max-w-content flex-col items-center gap-5 px-5 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Built for teams that change over time</p>
        <div className="flex flex-wrap justify-center gap-x-8 gap-y-3">
          {audiences.map((name) => <span key={name} className="text-sm font-semibold text-slate-500">{name}</span>)}
        </div>
      </div>
    </section>
  )
}

export default function Benefits() {
  return (
    <section className="bg-white py-20 md:py-24">
      <div className="mx-auto grid max-w-content gap-10 px-5 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:px-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary-700">Why continuity matters</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Keep the work moving, even when roles change.</h2>
          <p className="mt-4 text-base leading-7 text-slate-600">A good transition is more than a document. It gives the next person enough context to make informed decisions and know who to ask.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            ['Less guesswork', 'Important context and open decisions have a clear home.'],
            ['Clear ownership', 'Successors and task owners know what comes next.'],
            ['Fewer surprises', 'Completeness warnings make gaps visible before review.'],
            ['Reusable knowledge', 'Procedures and resources stay connected to the work.'],
          ].map(([title, body]) => (
            <div key={title} className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
              <p className="text-sm font-semibold text-slate-900">{title}</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
