import { listLoans } from '../api.js'
import { formatDate, loanStatus } from '../format.js'
import usePaged from '../usePaged.js'
import Modal from '../components/Modal.jsx'

// Everything one member has borrowed, newest first.
export default function MemberLoans({ member, onClose }) {
  const { page, loading, error } = usePaged(listLoans, { member_id: member.id, limit: 100 })

  return (
    <Modal title={`${member.name}'s loans`} onClose={onClose}>
      <p className="subtle-line">{member.email}</p>
      {error && <p className="message error">{error}</p>}
      {loading && <p className="message">Loading…</p>}
      {!loading && !error && page.items.length === 0 && <p className="message">No loans yet.</p>}
      {!loading && !error && page.items.length > 0 && (
        <ul className="loan-list">
          {page.items.map((loan) => {
            const status = loanStatus(loan)
            return (
              <li key={loan.id}>
                <span className="loan-list-title">{loan.book.title}</span>
                <span className="loan-list-meta">
                  Borrowed {formatDate(loan.loaned_on)} ·{' '}
                  {loan.returned_on ? `returned ${formatDate(loan.returned_on)}` : `due ${formatDate(loan.due_on)}`}
                </span>
                <span className={`badge ${status.tone}`}>{status.label}</span>
              </li>
            )
          })}
        </ul>
      )}
    </Modal>
  )
}
