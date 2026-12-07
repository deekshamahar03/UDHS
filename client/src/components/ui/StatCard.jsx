// Displays one high-level metric with an optional icon and supporting note.
export default function StatCard({ label, value, note, icon: Icon, tone = 'blue' }) {
  const tones = {
    blue: 'bg-primary-50 text-primary-700',
    green: 'bg-emerald-50 text-emerald-700',
    amber: 'bg-amber-50 text-amber-700',
    red: 'bg-red-50 text-red-700',
  }
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{value ?? '—'}</p>
          {note && <p className="mt-1 text-xs text-slate-500">{note}</p>}
        </div>
        {Icon && <span className={`rounded-lg p-2.5 ${tones[tone] || tones.blue}`}><Icon size={20} aria-hidden="true" /></span>}
      </div>
    </section>
  )
}
