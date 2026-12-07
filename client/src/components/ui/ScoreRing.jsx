// Shows a completeness score in a compact circular meter.
export default function ScoreRing({ score = 0, size = 72, label = 'Completeness' }) {
  const value = Math.max(0, Math.min(100, Number(score) || 0))
  const color = value < 40 ? '#ef4444' : value < 70 ? '#f59e0b' : value < 90 ? '#3b82f6' : '#10b981'
  const radius = 30
  const circumference = 2 * Math.PI * radius
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }} role="img" aria-label={`${label}: ${value}%`}>
      <svg viewBox="0 0 72 72" className="-rotate-90" aria-hidden="true">
        <circle cx="36" cy="36" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="7" />
        <circle
          cx="36"
          cy="36"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - value / 100)}
        />
      </svg>
      <span className="absolute text-sm font-bold text-slate-800">{value}%</span>
    </div>
  )
}
