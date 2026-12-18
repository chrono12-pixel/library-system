import { useMemo, useState } from 'react'
import { BookOpen, CheckCircle2, Plus, RotateCcw, Search, X } from 'lucide-react'
import type { Book, Loan, Member } from '../types'
import { dateKey, dueLabel, formatDate, loanStatus } from '../utils'
import { Avatar } from './Avatar'
import { BookCover } from './BookCover'
import { LoanStatusPill } from './StatusPill'

interface LoansProps {
  books: Book[]
  members: Member[]
  loans: Loan[]
  onIssue: () => void
  onReturn: (loanId: string) => void
  onRenew: (loanId: string) => void
}

type LoanTab = 'active' | 'overdue' | 'due-soon' | 'returned' | 'all'

const TABS: Array<{ id: LoanTab; label: string }> = [
  { id: 'active', label: 'On loan' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'due-soon', label: 'Due soon' },
  { id: 'returned', label: 'Returned' },
  { id: 'all', label: 'All records' },
]

export function Loans({ books, members, loans, onIssue, onReturn, onRenew }: LoansProps) {
  const [tab, setTab] = useState<LoanTab>('active')
  const [query, setQuery] = useState('')
  const today = dateKey()

  const booksById = useMemo(() => new Map(books.map((book) => [book.id, book])), [books])
  const membersById = useMemo(
    () => new Map(members.map((member) => [member.id, member])),
    [members],
  )

  const counts = useMemo(() => {
    const next: Record<LoanTab, number> = {
      active: 0,
      overdue: 0,
      'due-soon': 0,
      returned: 0,
      all: loans.length,
    }
    for (const loan of loans) {
      const status = loanStatus(loan, today)
      if (status === 'returned') {
        next.returned += 1
        continue
      }
      next.active += 1
      if (status === 'overdue') next.overdue += 1
      if (status === 'due-soon') next['due-soon'] += 1
    }
    return next
  }, [loans, today])

  const filteredLoans = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const rows = loans.filter((loan) => {
      const status = loanStatus(loan, today)
      if (tab === 'active' && status === 'returned') return false
      if (tab === 'overdue' && status !== 'overdue') return false
      if (tab === 'due-soon' && status !== 'due-soon') return false
      if (tab === 'returned' && status !== 'returned') return false

      const book = booksById.get(loan.bookId)
      const member = membersById.get(loan.memberId)
      if (!book || !member) return false
      if (!needle) return true
      return [book.title, book.author, member.name, member.email, loan.id]
        .join(' ')
        .toLowerCase()
        .includes(needle)
    })

    return rows.sort((a, b) => {
      if (tab === 'returned') {
        return (b.returnedAt ?? '').localeCompare(a.returnedAt ?? '')
      }
      if (tab === 'all') {
        return b.borrowedAt.localeCompare(a.borrowedAt)
      }
      return a.dueDate.localeCompare(b.dueDate)
    })
  }, [loans, tab, query, booksById, membersById, today])

  const emptyCopy: Record<LoanTab, { title: string; text: string }> = {
    active: { title: 'No books are on loan', text: 'Issue a book to a member and it will show up here.' },
    overdue: { title: 'No overdue books', text: 'Every loan is still within its due date. Nice work.' },
    'due-soon': { title: 'Nothing due soon', text: 'No books are due today or in the next three days.' },
    returned: { title: 'No returned loans yet', text: 'Books appear here after they come back to the desk.' },
    all: { title: 'No borrowing records', text: 'Issue the first book to start the borrowing history.' },
  }

  const hasSearch = query.trim() !== ''

  return (
    <div className="view">
      <header className="page-head">
        <div>
          <p className="eyebrow">Circulation</p>
          <h1>Borrowing</h1>
          <p className="page-sub">
            {counts.active} {counts.active === 1 ? 'book' : 'books'} on loan · {counts.overdue}{' '}
            overdue · {counts['due-soon']} due soon
          </p>
        </div>
        <div className="head-actions">
          <button type="button" className="btn btn--primary" onClick={onIssue}>
            <Plus size={16} /> Issue a book
          </button>
        </div>
      </header>

      <div className="toolbar toolbar--loans" role="search">
        <div className="search-box">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by book or member…"
            aria-label="Search borrowing records"
          />
          {hasSearch && (
            <button
              type="button"
              className="search-box__clear"
              onClick={() => setQuery('')}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="segmented segmented--wrap" role="group" aria-label="Filter loans">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`segmented__btn ${tab === item.id ? 'is-active' : ''}`}
              aria-pressed={tab === item.id}
              onClick={() => setTab(item.id)}
            >
              {item.label}
              <span className="segmented__count">{counts[item.id]}</span>
            </button>
          ))}
        </div>
      </div>

      {filteredLoans.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state__icon"><BookOpen size={26} /></span>
          <h2>{hasSearch ? 'No loans match your search' : emptyCopy[tab].title}</h2>
          <p>{hasSearch ? 'Try a different book title or member name.' : emptyCopy[tab].text}</p>
          {hasSearch ? (
            <button type="button" className="btn btn--secondary" onClick={() => setQuery('')}>
              Clear search
            </button>
          ) : (
            tab !== 'returned' && tab !== 'all' && (
              <button type="button" className="btn btn--primary" onClick={onIssue}>
                <Plus size={16} /> Issue a book
              </button>
            )
          )}
        </div>
      ) : (
        <div className="panel panel--table">
          <div className="table-wrap">
            <table className="data-table loans-table">
              <thead>
                <tr>
                  <th>Book</th>
                  <th>Borrower</th>
                  <th>Borrowed</th>
                  <th>Due / returned</th>
                  <th>Status</th>
                  <th><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {filteredLoans.map((loan) => {
                  const book = booksById.get(loan.bookId)
                  const member = membersById.get(loan.memberId)
                  if (!book || !member) return null
                  const status = loanStatus(loan, today)
                  const returned = status === 'returned'
                  const canRenew = !returned && status !== 'overdue' && loan.renewals < 2
                  const renewTitle = returned
                    ? ''
                    : status === 'overdue'
                      ? 'Overdue books must be returned before they can be renewed.'
                      : loan.renewals >= 2
                        ? 'This loan has reached its two-renewal limit.'
                        : 'Extend this loan by 14 days'

                  return (
                    <tr key={loan.id}>
                      <td>
                        <div className="book-cell">
                          <BookCover book={book} size="xs" />
                          <div>
                            <span className="book-cell__title">{book.title}</span>
                            <span className="book-cell__sub">{book.author}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="person-cell">
                          <Avatar name={member.name} id={member.id} />
                          <div>
                            <span className="person-cell__name">{member.name}</span>
                            <span className="person-cell__sub">{member.id.toUpperCase()}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="date-cell">{formatDate(loan.borrowedAt)}</span>
                      </td>
                      <td>
                        {returned ? (
                          <>
                            <span className="due-cell">{formatDate(loan.returnedAt ?? loan.dueDate)}</span>
                            <span className="due-note">Was due {formatDate(loan.dueDate, false)}</span>
                          </>
                        ) : (
                          <>
                            <span className="due-cell">{formatDate(loan.dueDate)}</span>
                            <span className={`due-note due-note--${status}`}>{dueLabel(loan, today)}</span>
                          </>
                        )}
                      </td>
                      <td>
                        <div className="status-cell">
                          <LoanStatusPill status={status} />
                          {loan.renewals > 0 && (
                            <span className="renewal-note">
                              Renewed {loan.renewals}×
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="cell-actions">
                        {returned ? (
                          <span className="muted-note"><CheckCircle2 size={14} /> Completed</span>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="btn btn--soft btn--sm"
                              onClick={() => onReturn(loan.id)}
                            >
                              <RotateCcw size={13} /> Return
                            </button>
                            <button
                              type="button"
                              className="btn btn--outline btn--sm"
                              onClick={() => onRenew(loan.id)}
                              disabled={!canRenew}
                              title={renewTitle}
                            >
                              Renew
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
