// Displays review feedback and collects a successor's decision and comment.
import { useState } from 'react'
import { MessageSquareText } from 'lucide-react'
import Alert from '../ui/Alert'
import Button from '../ui/Button'
import Modal from '../ui/Modal'
import Textarea from '../ui/Textarea'

export default function ReviewPanel({ review, open, onClose, onSubmit, submitting, error }) {
  const [decision, setDecision] = useState('accepted')
  const [comment, setComment] = useState('')

  const submit = async () => {
    if (decision === 'rejected' && !comment.trim()) return
    const succeeded = await onSubmit({ decision, comment: comment.trim() })
    if (succeeded === false) return
    setComment('')
    setDecision('accepted')
  }

  return (
    <>
      {review?.comment && (
        <Alert variant={review.decision === 'rejected' ? 'error' : 'info'} title="Review comment" className="mb-5">
          <div className="flex items-start gap-2"><MessageSquareText size={16} className="mt-0.5 shrink-0" /><span>{review.comment}</span></div>
        </Alert>
      )}
      <Modal open={open} onClose={onClose} title="Review handover">
        <div className="space-y-4">
          {error && <Alert variant="error">{error}</Alert>}
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-slate-700">Decision</legend>
            <div className="grid grid-cols-2 gap-3">
              {['accepted', 'rejected'].map((value) => (
                <button key={value} type="button" aria-pressed={decision === value} onClick={() => setDecision(value)} className={`min-h-10 rounded-lg border px-3 text-sm font-semibold capitalize ${decision === value ? value === 'rejected' ? 'border-red-300 bg-red-50 text-red-700' : 'border-emerald-300 bg-emerald-50 text-emerald-700' : 'border-slate-200 text-slate-600'}`}>
                  {value}
                </button>
              ))}
            </div>
          </fieldset>
          <Textarea label={decision === 'rejected' ? 'Comment (required)' : 'Comment (optional)'} rows={4} maxLength={2000} required={decision === 'rejected'} value={comment} onChange={(event) => setComment(event.target.value)} helperText={decision === 'rejected' ? 'Explain what needs to change before resubmission.' : 'Add context for the handover owner.'} />
          {decision === 'rejected' && !comment.trim() && <p className="text-xs text-red-600">A comment is required to reject a handover.</p>}
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button variant={decision === 'rejected' ? 'danger' : 'primary'} loading={submitting} disabled={decision === 'rejected' && !comment.trim()} onClick={submit}>Submit review</Button>
          </div>
        </div>
      </Modal>
    </>
  )
}
