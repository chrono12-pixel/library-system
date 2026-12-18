import { useState } from 'react'
import { AlertCircle } from 'lucide-react'
import { Modal } from './Modal'

interface ConfirmDialogProps {
  title: string
  message: string
  confirmLabel: string
  onCancel: () => void
  onConfirm: () => string | null
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  const [error, setError] = useState<string | null>(null)

  const handleConfirm = () => {
    const result = onConfirm()
    if (result) setError(result)
    else onCancel()
  }

  return (
    <Modal title={title} size="sm" onClose={onCancel}>
      <p className="confirm-text">{message}</p>

      {error && (
        <p className="form-error" role="alert">
          <AlertCircle size={15} /> {error}
        </p>
      )}

      <div className="modal__foot">
        <button type="button" className="btn btn--ghost" onClick={onCancel}>
          Cancel
        </button>
        <button type="button" className="btn btn--danger" onClick={handleConfirm}>
          {confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
