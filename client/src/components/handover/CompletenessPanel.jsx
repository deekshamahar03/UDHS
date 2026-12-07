// Shows the saved completeness score and actionable warning messages.
import { useCallback, useEffect, useState } from 'react'
import { getHandoverCompleteness } from '../../api/handoverApi'
import Alert from '../ui/Alert'
import Card from '../ui/Card'
import ScoreRing from '../ui/ScoreRing'
import Spinner from '../ui/Spinner'

export default function CompletenessPanel({ handoverId, refreshKey = 0 }) {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    if (!handoverId) return
    setLoading(true)
    setError('')
    try {
      const response = await getHandoverCompleteness(handoverId)
      setResult(response.data)
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load completeness details.')
    } finally {
      setLoading(false)
    }
  }, [handoverId])

  useEffect(() => { load() }, [load, refreshKey])

  return (
    <Card className="h-fit">
      <h2 className="font-semibold text-slate-900">Completeness</h2>
      {!handoverId ? <p className="mt-3 text-sm text-slate-500">Save this draft to calculate its completeness score.</p> : loading && !result ? <div className="mt-4"><Spinner label="Checking completeness" /></div> : error ? <Alert variant="error" className="mt-3">{error}<button type="button" onClick={load} className="ml-2 font-semibold underline">Retry</button></Alert> : result && (
        <>
          <div className="mt-4 flex items-center gap-4">
            <ScoreRing score={result.score} size={76} />
            <div><p className="text-sm font-semibold capitalize text-slate-800">{result.level}</p><p className="mt-1 text-xs text-slate-500">{result.score} of 100 points</p></div>
          </div>
          {result.warnings.length > 0 && (
            <div className="mt-5">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">To improve</p>
              <ul className="space-y-2">{result.warnings.map((warning) => <li key={warning.code} className="flex gap-2 text-xs leading-5 text-slate-600"><span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />{warning.message}</li>)}</ul>
            </div>
          )}
        </>
      )}
    </Card>
  )
}
