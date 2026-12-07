// Displays an accessible loading indicator.
export default function Spinner({ size = 'md', label = 'Loading', fullPage = false }) {
  const sizes = { sm: 'h-4 w-4 border-2', md: 'h-6 w-6 border-2', lg: 'h-9 w-9 border-[3px]' }
  const content = (
    <span className="inline-flex items-center gap-2 text-sm text-slate-500" role="status" aria-live="polite">
      <span className={`${sizes[size] || sizes.md} animate-spin rounded-full border-primary-200 border-t-primary-600`} aria-hidden="true" />
      <span>{label}</span>
    </span>
  )
  return fullPage ? <div className="flex min-h-screen items-center justify-center">{content}</div> : content
}
