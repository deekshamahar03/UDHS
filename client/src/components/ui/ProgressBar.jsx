// Shows an accessible percentage progress bar.
export default function ProgressBar({ value = 0, label, className = '' }) {
  const percent = Math.max(0, Math.min(100, Number(value) || 0))
  return (
    <div className={className}>
      {(label || `${percent}%`)}{label && <span className="float-right text-xs text-slate-500">{percent}%</span>}
      <div
        className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100"
        role="progressbar"
        aria-label={label || 'Progress'}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="h-full rounded-full bg-primary-600 transition-[width] duration-500" style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}
