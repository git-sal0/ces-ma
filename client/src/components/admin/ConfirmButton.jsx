import { useState } from 'react'
import { Trash2 } from 'lucide-react'

// Two-step delete: the first click asks for confirmation, the second one deletes.
// onConfirm must handle its own errors (the parent shows them).
function ConfirmButton({ label = 'Supprimer', message, onConfirm }) {
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)

  async function handleConfirm() {
    setBusy(true)
    try {
      await onConfirm()
    } finally {
      setBusy(false)
      setAsking(false)
    }
  }

  if (!asking) {
    return (
      <button
        type="button"
        className="admin-btn admin-btn-danger admin-btn-small"
        onClick={() => setAsking(true)}
      >
        <Trash2 size={14} /> {label}
      </button>
    )
  }

  return (
    <span className="admin-confirm" role="group" aria-label="Confirmer la suppression">
      {message && <span className="admin-confirm-text">{message}</span>}
      <button
        type="button"
        className="admin-btn admin-btn-danger admin-btn-small"
        onClick={handleConfirm}
        disabled={busy}
      >
        {busy ? 'Suppression...' : 'Oui, supprimer'}
      </button>
      <button
        type="button"
        className="admin-btn admin-btn-secondary admin-btn-small"
        onClick={() => setAsking(false)}
        disabled={busy}
      >
        Annuler
      </button>
    </span>
  )
}

export default ConfirmButton