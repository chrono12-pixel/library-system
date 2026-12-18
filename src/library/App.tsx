import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertCircle,
  ArrowLeftRight,
  BookOpen,
  CheckCircle2,
  Clock,
  LayoutDashboard,
  Library,
  Menu,
  RotateCcw,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react'
import { BookFormModal } from './components/BookFormModal'
import { Catalog } from './components/Catalog'
import { ConfirmDialog } from './components/ConfirmDialog'
import { Dashboard } from './components/Dashboard'
import { IssueBookModal } from './components/IssueBookModal'
import { Loans } from './components/Loans'
import { MemberFormModal } from './components/MemberFormModal'
import { Members } from './components/Members'
import { createSeed, loadLibrary, saveLibrary } from './data'
import type {
  Book,
  BookInput,
  LibraryState,
  Loan,
  Member,
  MemberInput,
  ModalState,
  ToastMessage,
  View,
} from './types'
import { addDays, dateKey, formatDate, loanStatus, uid } from './utils'

const NAV_ITEMS: Array<{ id: View; label: string; icon: LucideIcon }> = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'catalog', label: 'Catalog', icon: Library },
  { id: 'members', label: 'Members', icon: Users },
  { id: 'loans', label: 'Borrowing', icon: ArrowLeftRight },
]

export function App() {
  const [state, setState] = useState<LibraryState>(loadLibrary)
  const [view, setView] = useState<View>('dashboard')
  const [modal, setModal] = useState<ModalState>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toasts, setToasts] = useState<ToastMessage[]>([])
  const toastId = useRef(0)
  const timers = useRef<number[]>([])

  useEffect(() => {
    saveLibrary(state)
  }, [state])

  useEffect(
    () => () => {
      for (const timer of timers.current) window.clearTimeout(timer)
    },
    [],
  )

  const pushToast = useCallback((message: string, tone: ToastMessage['tone'] = 'success') => {
    const id = (toastId.current += 1)
    setToasts((previous) => [...previous.slice(-2), { id, message, tone }])
    const timer = window.setTimeout(() => {
      setToasts((previous) => previous.filter((toast) => toast.id !== id))
    }, 4200)
    timers.current.push(timer)
  }, [])

  const dismissToast = (id: number) => {
    setToasts((previous) => previous.filter((toast) => toast.id !== id))
  }

  const navigate = (next: View) => {
    setView(next)
    setSidebarOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const closeModal = () => setModal(null)

  const openIssue = (bookId?: string, memberId?: string) => {
    setModal({ type: 'issue', bookId, memberId })
  }

  const activeLoans = useMemo(() => state.loans.filter((loan) => !loan.returnedAt), [state.loans])
  const overdueCount = useMemo(
    () => activeLoans.filter((loan) => loanStatus(loan) === 'overdue').length,
    [activeLoans],
  )
  const allCategories = useMemo(
    () => [...new Set(state.books.map((book) => book.category))],
    [state.books],
  )

  const issueBook = (bookId: string, memberId: string, dueDate: string): string | null => {
    const book = state.books.find((item) => item.id === bookId)
    const member = state.members.find((item) => item.id === memberId)
    const today = dateKey()

    if (!book) return 'That book is no longer in the catalog.'
    if (book.copiesAvailable < 1) return 'All copies of this book are on loan.'
    if (!member) return 'That member could not be found.'
    if (member.status === 'suspended') {
      return `${member.name} is suspended and cannot borrow new books.`
    }
    if (!dueDate) return 'Choose a due date.'
    if (dueDate < today) return 'The due date cannot be in the past.'
    if (
      state.loans.some(
        (loan) => !loan.returnedAt && loan.bookId === bookId && loan.memberId === memberId,
      )
    ) {
      return `${member.name} already has a copy of this book on loan.`
    }

    const loan: Loan = {
      id: uid('l'),
      bookId,
      memberId,
      borrowedAt: today,
      dueDate,
      returnedAt: null,
      renewals: 0,
    }

    setState((previous) => ({
      ...previous,
      loans: [...previous.loans, loan],
      books: previous.books.map((item) =>
        item.id === bookId ? { ...item, copiesAvailable: item.copiesAvailable - 1 } : item,
      ),
    }))
    pushToast(`“${book.title}” is now on loan to ${member.name}.`)
    return null
  }

  const returnLoan = (loanId: string) => {
    const loan = state.loans.find((item) => item.id === loanId)
    if (!loan || loan.returnedAt) return
    const today = dateKey()
    const title = state.books.find((book) => book.id === loan.bookId)?.title ?? 'Book'

    setState((previous) => ({
      ...previous,
      loans: previous.loans.map((item) =>
        item.id === loanId ? { ...item, returnedAt: today } : item,
      ),
      books: previous.books.map((book) =>
        book.id === loan.bookId
          ? { ...book, copiesAvailable: Math.min(book.copiesTotal, book.copiesAvailable + 1) }
          : book,
      ),
    }))
    pushToast(`“${title}” is back on the shelf.`)
  }

  const renewLoan = (loanId: string) => {
    const loan = state.loans.find((item) => item.id === loanId)
    if (!loan || loan.returnedAt) return

    const status = loanStatus(loan)
    if (status === 'overdue') {
      pushToast('Overdue books must be returned before they can be renewed.', 'error')
      return
    }
    if (loan.renewals >= 2) {
      pushToast('This loan has reached its two-renewal limit.', 'error')
      return
    }

    const nextDueDate = addDays(loan.dueDate, 14)
    setState((previous) => ({
      ...previous,
      loans: previous.loans.map((item) =>
        item.id === loanId
          ? { ...item, dueDate: nextDueDate, renewals: item.renewals + 1 }
          : item,
      ),
    }))
    pushToast(`Loan extended by 14 days, to ${formatDate(nextDueDate)}.`)
  }

  const saveBook = (input: BookInput, id?: string): string | null => {
    if (input.isbn && state.books.some((book) => book.id !== id && book.isbn === input.isbn)) {
      return 'Another title already uses this ISBN.'
    }

    if (id) {
      const existing = state.books.find((book) => book.id === id)
      if (!existing) return 'That title could not be found.'
      const onLoan = state.loans.filter((loan) => !loan.returnedAt && loan.bookId === id).length
      if (input.copiesTotal < onLoan) {
        return `${onLoan} ${onLoan === 1 ? 'copy is' : 'copies are'} on loan. Copies owned cannot be fewer than that.`
      }
      setState((previous) => ({
        ...previous,
        books: previous.books.map((book) =>
          book.id === id
            ? { ...book, ...input, copiesAvailable: input.copiesTotal - onLoan }
            : book,
        ),
      }))
      pushToast('Book details updated.')
    } else {
      const newBook: Book = {
        ...input,
        id: uid('b'),
        copiesAvailable: input.copiesTotal,
        addedAt: dateKey(),
      }
      setState((previous) => ({ ...previous, books: [newBook, ...previous.books] }))
      pushToast(`“${input.title}” was added to the catalog.`)
    }
    return null
  }

  const deleteBook = (book: Book): string | null => {
    const onLoan = state.loans.some((loan) => !loan.returnedAt && loan.bookId === book.id)
    if (onLoan) {
      return `“${book.title}” still has copies on loan. Return them before deleting the title.`
    }
    setState((previous) => ({
      ...previous,
      books: previous.books.filter((item) => item.id !== book.id),
      loans: previous.loans.filter((loan) => loan.bookId !== book.id),
    }))
    pushToast(`“${book.title}” was removed from the catalog.`)
    return null
  }

  const saveMember = (input: MemberInput, id?: string): string | null => {
    const email = input.email.trim().toLowerCase()
    if (state.members.some((member) => member.id !== id && member.email.toLowerCase() === email)) {
      return 'Another member already uses this email address.'
    }

    if (id) {
      const existing = state.members.find((member) => member.id === id)
      if (!existing) return 'That member could not be found.'
      setState((previous) => ({
        ...previous,
        members: previous.members.map((member) =>
          member.id === id ? { ...member, ...input, email } : member,
        ),
      }))
      pushToast('Member details updated.')
    } else {
      const newMember: Member = {
        ...input,
        id: uid('m'),
        email,
        joinedAt: dateKey(),
      }
      setState((previous) => ({ ...previous, members: [newMember, ...previous.members] }))
      pushToast(`${input.name} is now a registered member.`)
    }
    return null
  }

  const deleteMember = (member: Member): string | null => {
    const onLoan = state.loans.some((loan) => !loan.returnedAt && loan.memberId === member.id)
    if (onLoan) {
      return `${member.name} still has books on loan. Return them before removing the member.`
    }
    setState((previous) => ({
      ...previous,
      members: previous.members.filter((item) => item.id !== member.id),
      loans: previous.loans.filter((loan) => loan.memberId !== member.id),
    }))
    pushToast(`${member.name} was removed from the member list.`)
    return null
  }

  const resetLibrary = (): string | null => {
    setState(createSeed())
    setView('dashboard')
    pushToast('The sample library was restored.')
    return null
  }

  const countFor = (item: View): number | null => {
    if (item === 'catalog') return state.books.length
    if (item === 'members') return state.members.length
    if (item === 'loans') return activeLoans.length
    return null
  }

  return (
    <div className="app-shell">
      <button
        type="button"
        className={`sidebar-scrim ${sidebarOpen ? 'is-visible' : ''}`}
        aria-label="Close navigation"
        tabIndex={sidebarOpen ? 0 : -1}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar ${sidebarOpen ? 'is-open' : ''}`} aria-label="Main navigation">
        <div className="sidebar__top">
          <button type="button" className="brand" onClick={() => navigate('dashboard')}>
            <span className="brand__mark"><BookOpen size={22} strokeWidth={2.1} /></span>
            <span className="brand__text">
              <span className="brand__name">Folio</span>
              <span className="brand__sub">Library system</span>
            </span>
          </button>
          <button
            type="button"
            className="sidebar__close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X size={19} />
          </button>
        </div>

        <nav className="nav">
          <span className="nav-label">Workspace</span>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const count = countFor(item.id)
            const alert = item.id === 'loans' && overdueCount > 0
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${view === item.id ? 'is-active' : ''}`}
                aria-current={view === item.id ? 'page' : undefined}
                title={alert ? `${overdueCount} overdue ${overdueCount === 1 ? 'loan' : 'loans'}` : undefined}
                onClick={() => navigate(item.id)}
              >
                <Icon size={18} strokeWidth={2} />
                {alert && <span className="nav-alert-dot" aria-hidden="true" />}
                <span>{item.label}</span>
                {count !== null && <span className="nav-badge">{count}</span>}
              </button>
            )
          })}
        </nav>

        <div className="sidebar__spacer" />

        <div className="sidebar-card">
          <div className="sidebar-card__icon"><Clock size={16} /></div>
          <strong>Rosewood branch</strong>
          <span>Mon – Sat · 9:00 – 18:00</span>
          <small>All changes save on this device.</small>
        </div>

        <div className="sidebar-foot">
          <button type="button" className="sidebar-reset" onClick={() => setModal({ type: 'reset' })}>
            <RotateCcw size={13} /> Reset sample
          </button>
          <span>Folio v1.0</span>
        </div>
      </aside>

      <div className="app-main">
        <header className="mobile-bar">
          <button type="button" className="brand brand--mobile" onClick={() => navigate('dashboard')}>
            <span className="brand__mark"><BookOpen size={20} strokeWidth={2.1} /></span>
            <span className="brand__name">Folio</span>
          </button>
          <button
            type="button"
            className="icon-btn mobile-menu"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={22} />
          </button>
        </header>

        <main className="page">
          {view === 'dashboard' && (
            <Dashboard
              state={state}
              onNavigate={navigate}
              onIssue={openIssue}
              onAddBook={() => setModal({ type: 'book' })}
              onAddMember={() => setModal({ type: 'member' })}
              onReturn={returnLoan}
            />
          )}

          {view === 'catalog' && (
            <Catalog
              books={state.books}
              onIssue={(bookId) => openIssue(bookId)}
              onAdd={() => setModal({ type: 'book' })}
              onEdit={(book) => setModal({ type: 'book', book })}
              onDelete={(book) => setModal({ type: 'delete-book', book })}
            />
          )}

          {view === 'members' && (
            <Members
              members={state.members}
              loans={state.loans}
              onIssue={(memberId) => openIssue(undefined, memberId)}
              onAdd={() => setModal({ type: 'member' })}
              onEdit={(member) => setModal({ type: 'member', member })}
              onDelete={(member) => setModal({ type: 'delete-member', member })}
            />
          )}

          {view === 'loans' && (
            <Loans
              books={state.books}
              members={state.members}
              loans={state.loans}
              onIssue={() => openIssue()}
              onReturn={returnLoan}
              onRenew={renewLoan}
            />
          )}
        </main>
      </div>

      {modal?.type === 'book' && (
        <BookFormModal
          book={modal.book}
          categories={allCategories}
          onClose={closeModal}
          onSave={saveBook}
        />
      )}

      {modal?.type === 'member' && (
        <MemberFormModal member={modal.member} onClose={closeModal} onSave={saveMember} />
      )}

      {modal?.type === 'issue' && (
        <IssueBookModal
          books={state.books}
          members={state.members}
          loans={state.loans}
          initialBookId={modal.bookId}
          initialMemberId={modal.memberId}
          onClose={closeModal}
          onIssue={issueBook}
        />
      )}

      {modal?.type === 'delete-book' && (
        <ConfirmDialog
          title="Delete this title?"
          message={`“${modal.book.title}” and its past borrowing records will be removed from your library. This cannot be undone.`}
          confirmLabel="Delete title"
          onCancel={closeModal}
          onConfirm={() => deleteBook(modal.book)}
        />
      )}

      {modal?.type === 'delete-member' && (
        <ConfirmDialog
          title="Remove this member?"
          message={`${modal.member.name} and their past borrowing records will be removed. This cannot be undone.`}
          confirmLabel="Remove member"
          onCancel={closeModal}
          onConfirm={() => deleteMember(modal.member)}
        />
      )}

      {modal?.type === 'reset' && (
        <ConfirmDialog
          title="Restore sample data?"
          message="This replaces the current catalog, members, and loans with the original sample library. Your changes on this device will be lost."
          confirmLabel="Restore samples"
          onCancel={closeModal}
          onConfirm={resetLibrary}
        />
      )}

      <div className="toast-stack" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast toast--${toast.tone}`} role="status">
            {toast.tone === 'error' ? <AlertCircle size={17} /> : <CheckCircle2 size={17} />}
            <span>{toast.message}</span>
            <button
              type="button"
              className="toast__close"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss message"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
