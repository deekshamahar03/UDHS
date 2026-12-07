// Provides previous/next controls for server-paginated lists.
import Button from './Button'

export default function Pagination({ page, pages, onChange, total }) {
  if (!pages || pages <= 1) return null
  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3">
      <p className="text-sm text-slate-500">Page {page} of {pages}{Number.isFinite(total) ? ` · ${total} items` : ''}</p>
      <div className="flex gap-2">
        <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</Button>
        <Button size="sm" variant="secondary" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next</Button>
      </div>
    </nav>
  )
}
