// Renders tabular data with explicit loading, error, and empty states.
import Alert from './Alert'
import EmptyState from './EmptyState'
import Spinner from './Spinner'

export default function DataTable({ columns, rows, rowKey = '_id', loading = false, error, emptyTitle, emptyDescription, onRetry }) {
  if (loading) return <div className="flex justify-center py-10"><Spinner label="Loading records" /></div>
  if (error) return <div className="p-4"><Alert variant="error" title="Could not load records">{error}</Alert>  {onRetry && <button type="button" className="mt-3 text-sm font-semibold text-primary-700" onClick={onRetry}>Try again</button>}</div>
  if (!rows?.length) return <EmptyState title={emptyTitle || 'No records found'} description={emptyDescription} />
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
        <thead className="sticky top-0 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>{columns.map((column) => <th key={column.key} scope="col" className={`px-4 py-3 font-semibold ${column.className || ''}`}>{column.label}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {rows.map((row) => (
            <tr key={row[rowKey]} className="hover:bg-slate-50">
              {columns.map((column) => (
                <td key={column.key} className={`px-4 py-3 text-slate-700 ${column.className || ''}`}>
                  {column.render ? column.render(row) : row[column.key] ?? '—'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
