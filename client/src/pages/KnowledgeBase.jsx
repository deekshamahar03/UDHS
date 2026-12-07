// Searches accessible handover resources and supports authenticated downloads.
import { useCallback, useEffect, useState } from 'react'
import { BookOpen, ExternalLink, FileText, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getDocuments } from '../api/documentApi'
import Alert from '../components/ui/Alert'
import Badge from '../components/ui/Badge'
import Card from '../components/ui/Card'
import DocumentList from '../components/document/DocumentList'
import EmptyState from '../components/ui/EmptyState'
import Input from '../components/ui/Input'
import Select from '../components/ui/Select'
import Spinner from '../components/ui/Spinner'
import { getErrorMessage } from '../utils/format'

const categories = ['sop', 'policy', 'report', 'credentials-guide', 'contract', 'template', 'reference', 'other']

export default function KnowledgeBase() {
  const [documents, setDocuments] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [type, setType] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await getDocuments({
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(category ? { category } : {}),
        ...(type ? { type } : {}),
      })
      setDocuments(response.data)
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not load knowledge resources.'))
    } finally {
      setLoading(false)
    }
  }, [category, search, type])

  useEffect(() => {
    const timer = window.setTimeout(load, 250)
    return () => window.clearTimeout(timer)
  }, [load])

  return (
    <div className="space-y-5">
      <header><p className="text-sm text-slate-500">A searchable library of shared procedures, files, and links.</p><h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">Knowledge base</h1></header>
      <Card>
        <div className="grid gap-4 md:grid-cols-[1fr_200px_180px]">
          <div className="relative"><Search size={16} className="absolute left-3 top-[38px] text-slate-400" aria-hidden="true" /><Input label="Search resources" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Title, description, or tag" className="pl-9" /></div>
          <Select label="Category" value={category} onChange={(event) => setCategory(event.target.value)}><option value="">All categories</option>{categories.map((value) => <option key={value} value={value}>{value.replace('-', ' ')}</option>)}</Select>
          <Select label="Resource type" value={type} onChange={(event) => setType(event.target.value)}><option value="">All types</option>{['file', 'procedure', 'link'].map((value) => <option key={value} value={value}>{value}</option>)}</Select>
        </div>
      </Card>
      {error && <Alert variant="error" title="Resources unavailable">{error}<button type="button" onClick={load} className="ml-2 font-semibold underline">Try again</button></Alert>}
      {loading ? <div className="flex justify-center py-12"><Spinner label="Searching resources" /></div> : documents.length ? (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {documents.map((item) => {
            const Icon = item.type === 'procedure' ? BookOpen : FileText
            return (
              <Card key={item._id} className="flex flex-col transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary-50 text-primary-700"><Icon size={19} /></span><div className="min-w-0 flex-1"><h2 className="line-clamp-2 text-sm font-semibold text-slate-900">{item.title}</h2><p className="mt-1 text-xs text-slate-500">{item.handover?.title || 'Handover resource'}</p></div></div>
                <div className="mt-3 flex flex-wrap gap-2"><Badge value={item.category} /><Badge value={item.type} /></div>
                <p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-slate-600">{item.description || (item.type === 'procedure' ? item.content : item.file?.originalName) || 'No description provided.'}</p>
                {item.tags?.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{item.tags.map((tag) => <span key={tag} className="rounded bg-slate-100 px-2 py-1 text-[10px] text-slate-500">#{tag}</span>)}</div>}
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <Link to={`/handovers/${item.handover?._id}`} className="text-xs font-semibold text-primary-700 hover:text-primary-800">Open handover</Link>
                  {item.type === 'link' && item.url && <a href={item.url} target="_blank" rel="noreferrer" aria-label={`Open ${item.title}`} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><ExternalLink size={16} /></a>}
                  {item.type === 'file' && <DocumentList documents={[item]} />}
                </div>
              </Card>
            )
          })}
        </section>
      ) : <Card><EmptyState title="No resources found" description="Try another search or category. Resources are added from a handover." /></Card>}
    </div>
  )
}
