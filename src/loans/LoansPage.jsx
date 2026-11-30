import { useState } from 'react'
import { deleteLoan, listLoans, returnLoan } from '../api.js'
import { formatDate, loanStatus, resultsLabel } from '../format.js'
import usePaged from '../usePaged.js'
import Pager from '../components/Pager.jsx'
import Cover from '../books/Cover.jsx'
import LendForm from './LendForm.jsx'
import RenewForm from './RenewForm.jsx'
import './loans.css'

const PAGE_SIZE = 20

// The backend's status filter values, with friendlier labels.
const STATUSES = [
  { value: 'all', label: 'All' },
  { value: 'open', label: 'Out' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'returned', label: 'Returned' },
]

export default function LoansPage() {
  const [status, setStatus] = useState('all')
  const [offset, setOffset] = useState(0)
  const [reload, setReload] = useState(0)
  const [dialog, setDialog] = useState(null) // { type: 'lend' } | { type: 'renew', loan } | null
  const [notice, setNotice] = useState(null) // { tone, text }

  const { page, loading, error } = usePaged(listLoans, { status, limit: PAGE_SIZE, offset, reload })
  const total = page?.total ?? 0
  const pager = { offset, total, pageSize: PAGE_SIZE, loading, onChange: setOffset }

  function changed(text) {
    setDialog(null)
    setNotice({ tone: 'success', text })
    setReload((n) => n + 1)
  }

  // Runs a loan action and shows the backend's answer, good or bad.
  async function act(action, successText) {
    try {
      await action()
      changed(successText)
    } catch (err) {
      setNotice({ tone: 'error', text: err.message })
    }
  }

  function markReturned(loan) {
    if (!window.confirm(`Mark “${loan.book.title}” as returned today?`)) return
    act(() => returnLoan(loan.id), `Returned “${loan.book.title}”.`)
  }

  function remove(loan) {
    const ok = window.confirm(
      `Delete this loan record?\n\nOnly do this for a loan entered by mistake. To finish a loan, use Return instead. This can't be undone.`,
    )
    if (ok) act(() => deleteLoan(loan.id), 'Deleted the loan record.')
  }

  return (
    <section>
      <div className="page-heading">
        <h2>Loans</h2>
        <button type="button" onClick={() => setDialog({ type: 'lend' })}>
          + Lend a book
        </button>
      </div>

      <div className="segmented" role="tablist" aria-label="Loan status">
        {STATUSES.map((s) => (
          <button
            key={s.value}
            type="button"
            role="tab"
            aria-selected={status === s.value}
            className={status === s.value ? 'active' : undefined}
            onClick={() => {
              setStatus(s.value)
              setOffset(0)
            }}
          >
            {s.label}
          </button>
        ))}
      </div>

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
            <span>{resultsLabel({ ...pager, noun: 'loans' })}</span>
            <Pager {...pager} />
          </div>

          {!loading && total === 0 ? (
            <p className="message">No loans here.</p>
          ) : (
            <div className={`table-wrap ${loading ? 'is-loading' : ''}`}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Book</th>
                    <th>Member</th>
                    <th>Borrowed</th>
                    <th>Due / returned</th>
                    <th>Status</th>
                    <th aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {page?.items.map((loan) => {
                    const s = loanStatus(loan)
                    const open = !loan.returned_on
                    return (
                      <tr key={loan.id} className={loan.overdue ? 'is-overdue' : undefined}>
                        <td>
                          <div className="loan-book">
                            <Cover book={loan.book} />
                            <div>
                              <div className="loan-book-title">{loan.book.title}</div>
                              <div className="subtle-cell">{loan.book.authors}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div>{loan.member.name}</div>
                          <div className="subtle-cell">{loan.member.email}</div>
                        </td>
                        <td className="subtle-cell">{formatDate(loan.loaned_on)}</td>
                        <td className={loan.overdue ? 'overdue-date' : 'subtle-cell'}>
                          {open ? formatDate(loan.due_on) : formatDate(loan.returned_on)}
                        </td>
                        <td>
                          <span className={`badge ${s.tone}`}>{s.label}</span>
                        </td>
                        <td>
                          <div className="row-actions">
                            {open && (
                              <>
                                <button type="button" onClick={() => markReturned(loan)}>
                                  Return
                                </button>
                                <button type="button" className="secondary" onClick={() => setDialog({ type: 'renew', loan })}>
                                  Renew
                                </button>
                              </>
                            )}
                            <button type="button" className="danger" onClick={() => remove(loan)}>
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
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

      {dialog?.type === 'lend' && (
        <LendForm
          onClose={() => setDialog(null)}
          onLent={(loan) => changed(`Lent “${loan.book.title}” to ${loan.member.name}, due ${formatDate(loan.due_on)}.`)}
        />
      )}
      {dialog?.type === 'renew' && (
        <RenewForm
          loan={dialog.loan}
          onClose={() => setDialog(null)}
          onRenewed={(loan) => changed(`Renewed “${loan.book.title}” until ${formatDate(loan.due_on)}.`)}
        />
      )}
    </section>
  )
}
