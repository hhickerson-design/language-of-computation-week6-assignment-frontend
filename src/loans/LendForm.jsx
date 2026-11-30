import { useEffect, useState } from 'react'
import { createLoan, listBooks, listMembers } from '../api.js'
import { addDays, formatDate, todayISO } from '../format.js'
import usePaged from '../usePaged.js'
import Modal from '../components/Modal.jsx'
import Cover from '../books/Cover.jsx'

// Lend a book: pick a member, find a book that's on the shelf, optionally set a due date.
export default function LendForm({ onClose, onLent }) {
  const members = usePaged(listMembers, { sort: 'name', limit: 100 })
  const [memberId, setMemberId] = useState('')

  const [bookQuery, setBookQuery] = useState('')
  const [found, setFound] = useState({ query: '', items: [], error: null })
  const [book, setBook] = useState(null)

  const [dueOn, setDueOn] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  // Search available books as you type, waiting 300 ms after the last keystroke.
  useEffect(() => {
    const q = bookQuery.trim()
    if (!q) return
    let cancelled = false
    const timer = setTimeout(() => {
      listBooks({ q, available: true, limit: 8 })
        .then((page) => !cancelled && setFound({ query: q, items: page.items, error: null }))
        .catch((err) => !cancelled && setFound({ query: q, items: [], error: err.message }))
    }, 300)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [bookQuery])

  const q = bookQuery.trim()
  const searching = q !== '' && found.query !== q

  async function submit(event) {
    event.preventDefault()
    if (!book) return setError('Choose a book first.')
    setSaving(true)
    setError(null)
    try {
      const body = { book_id: book.id, member_id: Number(memberId) }
      if (dueOn) body.due_on = dueOn // otherwise the backend uses 14 days from today
      onLent(await createLoan(body))
    } catch (err) {
      // e.g. 409 "Book 3 is already on loan (loan 3, due 2026-11-14)"
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <Modal title="Lend a book" onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <label>
          Member
          <select required value={memberId} onChange={(e) => setMemberId(e.target.value)}>
            <option value="" disabled>
              {members.loading ? 'Loading members…' : 'Choose a member'}
            </option>
            {members.page?.items.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.open_loans} out)
              </option>
            ))}
          </select>
        </label>

        <div className="form-field">
          <span className="form-label">Book</span>
          {book ? (
            <div className="chosen-book">
              <Cover book={book} />
              <div>
                <div className="loan-book-title">{book.title}</div>
                <div className="subtle-cell">{book.authors}</div>
              </div>
              <button type="button" className="secondary small" onClick={() => setBook(null)}>
                Change
              </button>
            </div>
          ) : (
            <>
              <input
                type="search"
                aria-label="Search books by title"
                placeholder="Type a title, e.g. gatsby"
                value={bookQuery}
                onChange={(e) => setBookQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
              />
              <span className="hint">Only books on the shelf are shown.</span>
              {searching && <p className="message">Searching…</p>}
              {!searching && found.error && <p className="message error">{found.error}</p>}
              {!searching && q && !found.error && found.items.length === 0 && (
                <p className="message">No available books match “{q}”.</p>
              )}
              {!searching && q && found.items.length > 0 && (
                <ul className="book-picker">
                  {found.items.map((b) => (
                    <li key={b.id}>
                      <button type="button" onClick={() => setBook(b)}>
                        <Cover book={b} />
                        <span>
                          <span className="loan-book-title">{b.title}</span>
                          <span className="subtle-cell">{b.authors}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>

        <label>
          Due date
          <input type="date" min={todayISO()} value={dueOn} onChange={(e) => setDueOn(e.target.value)} />
          <span className="hint">Leave empty for two weeks from today ({formatDate(addDays(todayISO(), 14))}).</span>
        </label>

        {error && <p className="message error">{error}</p>}

        <div className="form-actions">
          <button type="button" className="secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" disabled={saving}>
            {saving ? 'Lending…' : 'Lend book'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
