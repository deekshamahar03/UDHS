// Maps common lifecycle values to readable semantic colors.
const styles = {
  draft: 'bg-slate-100 text-slate-700',
  pending: 'bg-amber-100 text-amber-800',
  accepted: 'bg-blue-100 text-blue-800',
  rejected: 'bg-red-100 text-red-700',
  completed: 'bg-emerald-100 text-emerald-800',
  low: 'bg-slate-100 text-slate-700',
  medium: 'bg-amber-100 text-amber-800',
  high: 'bg-red-100 text-red-700',
  default: 'bg-primary-50 text-primary-700',
}

export default function Badge({ children, value, className = '' }) {
  const text = value ?? children
  const style = styles[String(text).toLowerCase()] || styles.default
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${style} ${className}`}>{text}</span>
}
