import { useEffect, useState } from 'react'

// Loads one page from the backend whenever `params` change.
// `fetchPage` must be a plain module function (like listMembers), not one made inside a component.
// Include a `reload` counter in params to fetch the same page again after a change.
// While a new page loads, the previous one stays available (so the screen can dim it, not blank it).
export default function usePaged(fetchPage, params) {
  const key = JSON.stringify(params)
  const [result, setResult] = useState(null) // { key, page, error }

  useEffect(() => {
    let cancelled = false
    const { reload: _reload, ...query } = JSON.parse(key)
    fetchPage(query)
      .then((page) => !cancelled && setResult({ key, page, error: null }))
      .catch((err) => !cancelled && setResult({ key, page: null, error: err.message }))
    return () => {
      cancelled = true
    }
  }, [fetchPage, key])

  const loading = result?.key !== key
  return { page: result?.page, loading, error: loading ? null : result.error }
}
