import { useState } from 'react'
import { renewLoan } from '../api.js'
import { addDays, formatDate, todayISO } from '../format.js'
import Modal from '../components/Modal.jsx'

// Pick a new due date. Suggests two more weeks from the later of today and the current due date.
export default function RenewForm({ loan, onClose, onRenewed }) {
  const today = todayISO()
  const base = loan.due_on > today ? loan.due_on : today // "2026-..." strings compare correctly
  const [dueOn, setDueOn] = useState(addDays(base, 14))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  async function submit(event) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      onRenewed(await renewLoan(loan.id, dueOn))
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <Modal title="Renew loan" onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <p className="subtle-line renew-summary">
          <strong>{loan.book.title}</strong>
          <br />
          {loan.member.name} · currently due {formatDate(loan.due_on)}
          {loan.overdue && <span className="badge danger">Overdue</span>}
        </p>
        <label>
          New due date
          <input type="date" required min={loan.loaned_on} value={dueOn} onChange={(e) => setDueOn(e.target.value)} />
        </label>

        {error && <p className="message error">{error}</p>}

        <div className="form-actions">
          <button type="button" className="secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" disabled={saving}>
            {saving ? 'Saving…' : 'Renew'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
