import { useEffect, useState } from 'react'
import BooksPage from './books/BooksPage.jsx'
import MembersPage from './members/MembersPage.jsx'
import LoansPage from './loans/LoansPage.jsx'

// Each screen has its own address after the "#", e.g. http://localhost:5173/#members.
// That keeps the browser's Back button and refresh working without a routing library.
const PAGES = [
  { id: 'books', label: 'Books', Component: BooksPage },
  { id: 'members', label: 'Members', Component: MembersPage },
  { id: 'loans', label: 'Loans', Component: LoansPage },
]

function currentPageId() {
  const id = window.location.hash.slice(1)
  return PAGES.some((p) => p.id === id) ? id : PAGES[0].id
}

export default function App() {
  const [pageId, setPageId] = useState(currentPageId)

  useEffect(() => {
    const onHashChange = () => {
      setPageId(currentPageId())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const { Component } = PAGES.find((p) => p.id === pageId)

  return (
    <>
      <header className="app-header">
        <div className="app-header-inner">
          <a href="#books" className="brand">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 19.5V5a2 2 0 0 1 2-2h13v16H6.5A2.5 2.5 0 0 0 4 21.5v-2Z" />
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H19" />
                <path d="M9 7h6" />
              </svg>
            </span>
            <span className="brand-text">
              <span className="brand-name">Library</span>
              <span className="brand-tagline">Books · Members · Loans</span>
            </span>
          </a>
          <nav aria-label="Main">
            {PAGES.map((p) => (
              <a
                key={p.id}
                href={`#${p.id}`}
                className={p.id === pageId ? 'active' : undefined}
                aria-current={p.id === pageId ? 'page' : undefined}
              >
                {p.label}
              </a>
            ))}
          </nav>
        </div>
      </header>
      <main>
        <Component />
      </main>
    </>
  )
}
