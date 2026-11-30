import { useState } from 'react'
import { deleteMember, listMembers } from '../api.js'
import { formatDate, resultsLabel } from '../format.js'
import usePaged from '../usePaged.js'
import Pager from '../components/Pager.jsx'
import MemberForm from './MemberForm.jsx'
import MemberLoans from './MemberLoans.jsx'

const PAGE_SIZE = 20
const EMPTY_FILTERS = { q: '', has_open_loans: '', sort: 'id', descending: false }

export default function MembersPage() {
  const [draft, setDraft] = useState(EMPTY_FILTERS)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [offset, setOffset] = useState(0)
  const [reload, setReload] = useState(0) // bump to fetch the list again after a change

  // Which pop-up is open: { type: 'add' } | { type: 'edit', member } | { type: 'loans', member } | null
  const [dialog, setDialog] = useState(null)
  const [notice, setNotice] = useState(null) // { tone: 'success' | 'error', text }

  const { page, loading, error } = usePaged(listMembers, { ...filters, limit: PAGE_SIZE, offset, reload })
  const total = page?.total ?? 0
  const pager = { offset, total, pageSize: PAGE_SIZE, loading, onChange: setOffset }

  function search(event) {
    event.preventDefault()
    setFilters(draft)
    setOffset(0)
  }

  function clear() {
    setDraft(EMPTY_FILTERS)
    setFilters(EMPTY_FILTERS)
    setOffset(0)
  }

  function saved(member, wasNew) {
    setDialog(null)
    setNotice({ tone: 'success', text: `${wasNew ? 'Added' : 'Saved'} ${member.name}.` })
    setReload((n) => n + 1)
  }

  async function remove(member) {
    if (!window.confirm(`Delete ${member.name}? This also deletes their returned loans and can't be undone.`)) return
    try {
      await deleteMember(member.id)
      setNotice({ tone: 'success', text: `Deleted ${member.name}.` })
      setReload((n) => n + 1)
    } catch (err) {
      // e.g. 409 "Member 1 still has 2 books out" — shown exactly as the backend says it.
      setNotice({ tone: 'error', text: err.message })
    }
  }

  return (
    <section>
      <div className="page-heading">
        <h2>Members</h2>
        <button type="button" onClick={() => setDialog({ type: 'add' })}>
          + Add member
        </button>
      </div>

      <form className="filters" onSubmit={search}>
        <label>
          Name or email
          <input
            type="search"
            value={draft.q}
            placeholder="e.g. sample"
            onChange={(e) => setDraft({ ...draft, q: e.target.value })}
          />
        </label>
        <label>
          Books out
          <select value={draft.has_open_loans} onChange={(e) => setDraft({ ...draft, has_open_loans: e.target.value })}>
            <option value="">Anyone</option>
            <option value="true">Has books out</option>
            <option value="false">No books out</option>
          </select>
        </label>
        <label>
          Sort by
          <select value={draft.sort} onChange={(e) => setDraft({ ...draft, sort: e.target.value })}>
            <option value="id">Default order</option>
            <option value="name">Name</option>
            <option value="joined_on">Date joined</option>
          </select>
        </label>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={draft.descending}
            onChange={(e) => setDraft({ ...draft, descending: e.target.checked })}
          />
          Reverse order
        </label>
        <div className="filter-buttons">
          <button type="submit">Search</button>
          <button type="button" className="secondary" onClick={clear}>
            Clear
          </button>
        </div>
      </form>

      {notice && (
        <div className={`banner ${notice.tone}`} role="status">
          <span>{notice.text}</span>
          <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss">
            ×
          </button>
        </div>
      )}

      {error ? (
        <p className="message error">{error}</p>
      ) : (
        <>
          <div className="results-bar">
            <span>{resultsLabel({ ...pager, noun: 'members' })}</span>
            <Pager {...pager} />
          </div>

          {!loading && total === 0 ? (
            <p className="message">No members match those filters.</p>
          ) : (
            <div className={`table-wrap ${loading ? 'is-loading' : ''}`}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Joined</th>
                    <th>Books out</th>
                    <th aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {page?.items.map((m) => (
                    <tr key={m.id}>
                      <td>
                        <button type="button" className="link-button" onClick={() => setDialog({ type: 'loans', member: m })}>
                          {m.name}
                        </button>
                      </td>
                      <td className="subtle-cell">{m.email}</td>
                      <td className="subtle-cell">{formatDate(m.joined_on)}</td>
                      <td>
                        <span className={`badge ${m.open_loans > 0 ? 'warn' : ''}`}>
                          {m.open_loans} {m.open_loans === 1 ? 'book' : 'books'}
                        </span>
                      </td>
                      <td>
                        <div className="row-actions">
                          <button type="button" className="secondary" onClick={() => setDialog({ type: 'loans', member: m })}>
                            Loans
                          </button>
                          <button type="button" className="secondary" onClick={() => setDialog({ type: 'edit', member: m })}>
                            Edit
                          </button>
                          <button type="button" className="danger" onClick={() => remove(m)}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {total > PAGE_SIZE && (
            <div className="results-bar bottom">
              <Pager {...pager} />
            </div>
          )}
        </>
      )}

      {dialog?.type === 'add' && <MemberForm onClose={() => setDialog(null)} onSaved={(m) => saved(m, true)} />}
      {dialog?.type === 'edit' && (
        <MemberForm member={dialog.member} onClose={() => setDialog(null)} onSaved={(m) => saved(m, false)} />
      )}
      {dialog?.type === 'loans' && <MemberLoans member={dialog.member} onClose={() => setDialog(null)} />}
    </section>
  )
}
