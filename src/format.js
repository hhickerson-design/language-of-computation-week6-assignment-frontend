// Small date helpers. The backend sends and accepts dates as "2026-11-30".

// "2026-11-30" -> "Nov 30, 2026"
export function formatDate(iso) {
  if (!iso) return '—'
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

// Today's date as "2026-11-30", in the user's own time zone.
export function todayISO() {
  return toISO(new Date())
}

// "2026-11-30" + 14 -> "2026-12-14"
export function addDays(iso, days) {
  const [y, m, d] = iso.split('-').map(Number)
  return toISO(new Date(y, m - 1, d + days))
}

// "Showing 21–40 of 10,014 books" (or "Loading…").
export function resultsLabel({ loading, offset, total, pageSize, noun }) {
  if (loading) return 'Loading…'
  const first = total === 0 ? 0 : offset + 1
  const last = Math.min(offset + pageSize, total)
  return `Showing ${first}–${last} of ${total.toLocaleString()} ${noun}`
}

// A loan's status as a label plus a badge color (see .badge in index.css).
export function loanStatus(loan) {
  if (loan.returned_on) return { label: 'Returned', tone: '' }
  if (loan.overdue) return { label: 'Overdue', tone: 'danger' }
  return { label: 'Out', tone: 'warn' }
}

function toISO(date) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}
