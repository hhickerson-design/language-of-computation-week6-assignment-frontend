import { useState } from 'react'
import { createMember, updateMember } from '../api.js'
import Modal from '../components/Modal.jsx'

// One form for both "Add member" (no `member`) and "Edit member" (with `member`).
export default function MemberForm({ member, onClose, onSaved }) {
  const editing = Boolean(member)
  const [name, setName] = useState(member?.name ?? '')
  const [email, setEmail] = useState(member?.email ?? '')
  const [joinedOn, setJoinedOn] = useState(member?.joined_on ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  async function submit(event) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      let saved
      if (editing) {
        // PATCH sends only what changed.
        const changes = {}
        if (name.trim() !== member.name) changes.name = name.trim()
        if (email.trim() !== member.email) changes.email = email.trim()
        if (joinedOn && joinedOn !== member.joined_on) changes.joined_on = joinedOn
        saved = Object.keys(changes).length ? await updateMember(member.id, changes) : member
      } else {
        const body = { name: name.trim(), email: email.trim() }
        if (joinedOn) body.joined_on = joinedOn // otherwise the backend uses today
        saved = await createMember(body)
      }
      onSaved(saved)
    } catch (err) {
      // e.g. 409 when the email is already used, or 422 for an invalid email
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <Modal title={editing ? `Edit ${member.name}` : 'Add a member'} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <label>
          Name
          <input required autoFocus value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label>
          Email
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          Joined on
          <input type="date" value={joinedOn} onChange={(e) => setJoinedOn(e.target.value)} />
          {!editing && <span className="hint">Leave empty for today.</span>}
        </label>

        {error && <p className="message error">{error}</p>}

        <div className="form-actions">
          <button type="button" className="secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" disabled={saving}>
            {saving ? 'Saving…' : editing ? 'Save changes' : 'Add member'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
