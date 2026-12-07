// Lists linked handover resources and downloads files through the authenticated API.
import { useState } from 'react'
import { BookOpen, Download, ExternalLink, FileText, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { downloadDocument } from '../../api/documentApi'
import { getErrorMessage } from '../../utils/format'
import Button from '../ui/Button'
import EmptyState from '../ui/EmptyState'
import ConfirmDialog from '../ui/ConfirmDialog'

export default function DocumentList({ documents = [], onDelete, canDelete = false }) {
  const [downloading, setDownloading] = useState('')
  const [error, setError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)

  const download = async (item) => {
    setDownloading(item._id)
    setError('')
    try {
      const blob = await downloadDocument(item._id)
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = item.file?.originalName || item.title
      anchor.click()
      URL.revokeObjectURL(url)
    } catch (requestError) {
      const message = getErrorMessage(requestError, 'Could not download this file.')
      setError(message)
      toast.error(message)
    } finally {
      setDownloading('')
    }
  }

  if (!documents.length) return <EmptyState title="No resources added" description="Files, links, and procedures will appear here." />
  return (
    <div className="space-y-3">
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {documents.map((item) => {
        const Icon = item.type === 'procedure' ? BookOpen : FileText
        return (
          <article key={item._id} className="flex items-center gap-3 rounded-xl border border-slate-200 p-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary-50 text-primary-700"><Icon size={18} /></span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">{item.title}</p>
              <p className="mt-1 line-clamp-2 text-xs text-slate-500">{item.description || item.category}</p>
            </div>
            {item.type === 'link' && item.url && <a href={item.url} target="_blank" rel="noreferrer" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label={`Open ${item.title}`}><ExternalLink size={17} /></a>}
            {item.type === 'file' && <Button size="sm" variant="secondary" loading={downloading === item._id} onClick={() => download(item)} aria-label={`Download ${item.title}`}><Download size={15} /><span className="sr-only">Download</span></Button>}
            {canDelete && <button type="button" onClick={() => setDeleteTarget(item)} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label={`Delete ${item.title}`}><Trash2 size={16} /></button>}
          </article>
        )
      })}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => onDelete(deleteTarget)}
        title="Delete resource?"
        message={`“${deleteTarget?.title || ''}” will be removed from this handover.`}
      />
    </div>
  )
}
