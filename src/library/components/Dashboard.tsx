import { useMemo } from 'react'
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  Library,
  Plus,
  RotateCcw,
  UserPlus,
} from 'lucide-react'
import { CATEGORY_COLORS } from '../data'
import type { LibraryState, View } from '../types'
import {
  dateKey,
  dueLabel,
  formatDate,
  formatLongDate,
  loanStatus,
} from '../utils'
import { Avatar } from './Avatar'
import { BookCover } from './BookCover'
import { LoanStatusPill } from './StatusPill'

interface DashboardProps {
  state: LibraryState
  onNavigate: (view: View) => void
  onIssue: (bookId?: string, memberId?: string) => void
  onAddBook: () => void
  onAddMember: () => void
  onReturn: (loanId: string) => void
}

function greetingForHour(hour: number): string {
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

export function Dashboard({
  state,
  onNavigate,
  onIssue,
  onAddBook,
  onAddMember,
  onReturn,
}: DashboardProps) {
  const today = dateKey()
  const now = new Date()

  const booksById = useMemo(() => new Map(state.books.map((book) => [book.id, book])), [state.books])
  const membersById = useMemo(
    () => new Map(state.members.map((member) => [member.id, member])),
    [state.members],
  )

  const activeLoans = useMemo(
    () => state.loans.filter((loan) => !loan.returnedAt),
    [state.loans],
  )
  const overdueLoans = useMemo(
    () => activeLoans.filter((loan) => loanStatus(loan, today) === 'overdue'),
    [activeLoans, today],
  )
  const dueSoonLoans = useMemo(
    () => activeLoans.filter((loan) => loanStatus(loan, today) === 'due-soon'),
    [activeLoans, today],
  )
  const totalCopies = useMemo(
    () => state.books.reduce((sum, book) => sum + book.copiesTotal, 0),
    [state.books],
  )
  const availableCopies = useMemo(
    () => state.books.reduce((sum, book) => sum + book.copiesAvailable, 0),
    [state.books],
  )

  const activity = useMemo(() => {
    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1)
      const prefix = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      return {
        key: prefix,
        label: date.toLocaleDateString('en-US', { month: 'short' }),
        count: state.loans.filter((loan) => loan.borrowedAt.startsWith(prefix)).length,
      }
    })
    const max = Math.max(1, ...months.map((month) => month.count))
    return { months, max }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.loans])

  const categories = useMemo(() => {
    const counts = new Map<string, number>()
    for (const book of state.books) {
      counts.set(book.category, (counts.get(book.category) ?? 0) + 1)
    }
    const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    const top = sorted.slice(0, 5)
    const rest = sorted.slice(5).reduce((sum, [, count]) => sum + count, 0)
    const rows = rest > 0 ? [...top, ['Other', rest] as [string, number]] : top
    const max = Math.max(1, ...rows.map(([, count]) => count))
    return { rows, max }
  }, [state.books])

  const upNext = useMemo(
    () =>
      [...activeLoans]
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
        .slice(0, 5),
    [activeLoans],
  )

  return (
    <div className="view">
      <header className="page-head">
        <div>
          <p className="eyebrow">{formatLongDate(now)}</p>
          <h1>{greetingForHour(now.getHours())}, librarian.</h1>
          <p className="page-sub">Here is what is happening at Rosewood Library today.</p>
        </div>
        <div className="head-actions">
          <button type="button" className="btn btn--secondary" onClick={onAddBook}>
            <Plus size={16} /> Add a title
          </button>
          <button type="button" className="btn btn--primary" onClick={() => onIssue()}>
            <BookOpen size={16} /> Issue a book
          </button>
        </div>
      </header>

      <section className="stats-grid" aria-label="Library totals">
        <button type="button" className="stat-card stat-card--green" onClick={() => onNavigate('catalog')}>
          <div className="stat-card__top">
            <span className="stat-card__icon"><Library size={18} /></span>
            <ArrowRight size={16} className="stat-card__arrow" />
          </div>
          <span className="stat-card__label">Titles in collection</span>
          <strong className="stat-card__value">{state.books.length}</strong>
          <span className="stat-card__note">{totalCopies} copies across the shelves</span>
        </button>

        <button type="button" className="stat-card stat-card--clay" onClick={() => onNavigate('loans')}>
          <div className="stat-card__top">
            <span className="stat-card__icon"><BookOpen size={18} /></span>
            <ArrowRight size={16} className="stat-card__arrow" />
          </div>
          <span className="stat-card__label">Books on loan</span>
          <strong className="stat-card__value">{activeLoans.length}</strong>
          <span className="stat-card__note">{availableCopies} copies ready to borrow</span>
        </button>

        <button type="button" className="stat-card stat-card--gold" onClick={() => onNavigate('loans')}>
          <div className="stat-card__top">
            <span className="stat-card__icon"><Clock size={18} /></span>
            <ArrowRight size={16} className="stat-card__arrow" />
          </div>
          <span className="stat-card__label">Due soon</span>
          <strong className="stat-card__value">{dueSoonLoans.length}</strong>
          <span className="stat-card__note">Due today or in the next 3 days</span>
        </button>

        <button
          type="button"
          className={`stat-card stat-card--red ${overdueLoans.length > 0 ? 'has-alert' : ''}`}
          onClick={() => onNavigate('loans')}
        >
          <div className="stat-card__top">
            <span className="stat-card__icon"><AlertCircle size={18} /></span>
            <ArrowRight size={16} className="stat-card__arrow" />
          </div>
          <span className="stat-card__label">Overdue</span>
          <strong className="stat-card__value">{overdueLoans.length}</strong>
          <span className="stat-card__note">
            {overdueLoans.length > 0 ? 'Needs a friendly follow-up' : 'Everything is on time'}
          </span>
        </button>
      </section>

      <section className="dashboard-grid">
        <article className="panel">
          <div className="panel__head">
            <div>
              <h2 className="panel__title">Borrowing activity</h2>
              <p className="panel__sub">Loans started in the last six months</p>
            </div>
            <span className="panel__tag"><CalendarDays size={13} /> 6 months</span>
          </div>
          <div
            className="activity-chart"
            role="img"
            aria-label={`Loans started per month: ${activity.months
              .map((month) => `${month.label} ${month.count}`)
              .join(', ')}`}
          >
            {activity.months.map((month) => (
              <div className="activity-col" key={month.key}>
                <span className="activity-value">{month.count}</span>
                <div className="activity-track">
                  <div
                    className="activity-bar"
                    style={{
                      height: `${month.count === 0 ? 3 : Math.max(12, (month.count / activity.max) * 100)}%`,
                    }}
                  />
                </div>
                <span className="activity-label">{month.label}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="panel">
          <div className="panel__head">
            <div>
              <h2 className="panel__title">Collection by category</h2>
              <p className="panel__sub">Titles per subject area</p>
            </div>
          </div>
          <div className="category-list">
            {categories.rows.map(([name, count], index) => (
              <div className="category-row" key={name}>
                <div className="category-row__top">
                  <span className="category-row__name">{name}</span>
                  <span className="category-row__count">{count}</span>
                </div>
                <div className="category-track">
                  <div
                    className="category-bar"
                    style={{
                      width: `${(count / categories.max) * 100}%`,
                      background: CATEGORY_COLORS[index % CATEGORY_COLORS.length],
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="dashboard-lower">
        <article className="panel">
          <div className="panel__head">
            <div>
              <h2 className="panel__title">On loan now</h2>
              <p className="panel__sub">The loans that need attention first</p>
            </div>
            <button type="button" className="link-btn" onClick={() => onNavigate('loans')}>
              View all <ArrowRight size={14} />
            </button>
          </div>
          {upNext.length === 0 ? (
            <div className="empty-inline">
              <CheckCircle2 size={20} />
              <div>
                <strong>No books are out right now.</strong>
                <span>Issue a book to start a loan.</span>
              </div>
            </div>
          ) : (
            <div className="table-wrap table-wrap--flush dashboard-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Book</th>
                    <th>Borrower</th>
                    <th>Due</th>
                    <th><span className="sr-only">Action</span></th>
                  </tr>
                </thead>
                <tbody>
                  {upNext.map((loan) => {
                    const book = booksById.get(loan.bookId)
                    const member = membersById.get(loan.memberId)
                    if (!book || !member) return null
                    const status = loanStatus(loan, today)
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
                            <span>{member.name}</span>
                          </div>
                        </td>
                        <td>
                          <span className="due-cell">{formatDate(loan.dueDate, false)}</span>
                          <span className={`due-note due-note--${status}`}>{dueLabel(loan, today)}</span>
                        </td>
                        <td className="cell-action">
                          <button
                            type="button"
                            className="btn btn--soft btn--sm"
                            onClick={() => onReturn(loan.id)}
                          >
                            <RotateCcw size={13} /> Return
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
          {upNext.length > 0 && (
            <div className="mini-loans">
              {upNext.map((loan) => {
                const book = booksById.get(loan.bookId)
                const member = membersById.get(loan.memberId)
                if (!book || !member) return null
                const status = loanStatus(loan, today)
                return (
                  <div className="mini-loan" key={loan.id}>
                    <div className="mini-loan__book">
                      <BookCover book={book} size="xs" />
                      <div>
                        <strong>{book.title}</strong>
                        <span>{book.author}</span>
                      </div>
                    </div>
                    <div className="mini-loan__row">
                      <span className="mini-loan__member">
                        <Avatar name={member.name} id={member.id} />
                        {member.name}
                      </span>
                      <LoanStatusPill status={status} />
                    </div>
                    <div className="mini-loan__foot">
                      <span className={`mini-loan__due due-note--${status}`}>{dueLabel(loan, today)}</span>
                      <button
                        type="button"
                        className="btn btn--soft btn--sm"
                        onClick={() => onReturn(loan.id)}
                      >
                        <RotateCcw size={13} /> Return
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </article>

        <aside className="panel desk-panel">
          <div className="panel__head">
            <div>
              <h2 className="panel__title">At the desk</h2>
              <p className="panel__sub">Shortcuts and follow-ups</p>
            </div>
          </div>

          <div className="shortcut-list">
            <button type="button" className="shortcut" onClick={() => onIssue()}>
              <span className="shortcut__icon shortcut__icon--green"><BookOpen size={17} /></span>
              <span className="shortcut__text">
                <strong>Issue a book</strong>
                <small>Start a new loan</small>
              </span>
              <ArrowRight size={15} />
            </button>
            <button type="button" className="shortcut" onClick={onAddBook}>
              <span className="shortcut__icon shortcut__icon--clay"><Plus size={17} /></span>
              <span className="shortcut__text">
                <strong>Add a title</strong>
                <small>Grow the catalog</small>
              </span>
              <ArrowRight size={15} />
            </button>
            <button type="button" className="shortcut" onClick={onAddMember}>
              <span className="shortcut__icon shortcut__icon--gold"><UserPlus size={17} /></span>
              <span className="shortcut__text">
                <strong>Register a member</strong>
                <small>Add a new borrower</small>
              </span>
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="desk-divider" />

          <div className="followups">
            <h3>Overdue follow-ups</h3>
            {overdueLoans.length === 0 ? (
              <div className="empty-inline empty-inline--small">
                <CheckCircle2 size={18} />
                <div>
                  <strong>All caught up.</strong>
                  <span>No overdue books right now.</span>
                </div>
              </div>
            ) : (
              overdueLoans.map((loan) => {
                const book = booksById.get(loan.bookId)
                const member = membersById.get(loan.memberId)
                if (!book || !member) return null
                return (
                  <button
                    type="button"
                    className="followup-row"
                    key={loan.id}
                    onClick={() => onNavigate('loans')}
                    title="Open borrowing records"
                  >
                    <Avatar name={member.name} id={member.id} />
                    <span className="followup-row__text">
                      <strong>{member.name}</strong>
                      <small>{book.title}</small>
                    </span>
                    <span className="followup-row__late">{dueLabel(loan, today)}</span>
                  </button>
                )
              })
            )}
          </div>
        </aside>
      </section>
    </div>
  )
}
