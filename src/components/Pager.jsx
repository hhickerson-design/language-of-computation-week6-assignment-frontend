// "← Previous  Page 2 of 501  Next →" for any paged list from the backend.
export default function Pager({ offset, total, pageSize, loading, onChange }) {
  const pageNumber = Math.floor(offset / pageSize) + 1
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  return (
    <span className="pager">
      <button type="button" disabled={loading || offset === 0} onClick={() => onChange(offset - pageSize)}>
        ← Previous
      </button>
      <span>
        Page {pageNumber} of {pageCount.toLocaleString()}
      </span>
      <button
        type="button"
        disabled={loading || offset + pageSize >= total}
        onClick={() => onChange(offset + pageSize)}
      >
        Next →
      </button>
    </span>
  )
}
