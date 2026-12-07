// Confirms destructive actions before running the supplied callback.
import { useState } from 'react'
import toast from 'react-hot-toast'
import Button from './Button'
import Modal from './Modal'
import { getErrorMessage } from '../../utils/format'

export default function ConfirmDialog({ open, onClose, onConfirm, title = 'Are you sure?', message, confirmLabel = 'Delete' }) {
  const [loading, setLoading] = useState(false)
  const confirm = async () => {
    setLoading(true)
    try {
      await onConfirm()
      onClose()
    } catch (error) {
      toast.error(getErrorMessage(error, 'The action could not be completed.'))
    } finally {
      setLoading(false)
    }
  }
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <p className="text-sm leading-6 text-slate-600">{message}</p>
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button variant="danger" loading={loading} onClick={confirm}>{confirmLabel}</Button>
      </div>
    </Modal>
  )
}
