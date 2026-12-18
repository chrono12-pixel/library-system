import { useMemo, useState, type FormEvent } from 'react'
import { AlertCircle, ChevronDown } from 'lucide-react'
import type { Book, Loan, Member } from '../types'
import { addDays, dateKey, formatDate } from '../utils'
import { BookCover } from './BookCover'
import { Modal } from './Modal'

interface IssueBookModalProps {
  books: Book[]
  members: Member[]
  loans: Loan[]
  initialBookId?: string
  initialMemberId?: string
  onClose: () => void
  onIssue: (bookId: string, memberId: string, dueDate: string) => string | null
}

const PRESETS = [7, 14, 21]

export function IssueBookModal({
  books,
  members,
  loans,
  initialBookId,
  initialMemberId,
  onClose,
  onIssue,
}: IssueBookModalProps) {
  const today = dateKey()
  const availableBooks = useMemo(
    () => books.filter((book) => book.copiesAvailable > 0),
    [books],
  )
  const activeMembers = useMemo(
    () => members.filter((member) => member.status === 'active'),
    [members],
  )

  const [bookId, setBookId] = useState(
    initialBookId && availableBooks.some((book) => book.id === initialBookId) ? initialBookId : '',
  )
  const [memberId, setMemberId] = useState(
    initialMemberId && activeMembers.some((member) => member.id === initialMemberId)
      ? initialMemberId
      : '',
  )
  const [dueDate, setDueDate] = useState(addDays(today, 14))
  const [error, setError] = useState<string | null>(null)

  const selectedBook = availableBooks.find((book) => book.id === bookId)
  const selectedMember = activeMembers.find((member) => member.id === memberId)
  const memberActiveLoans = selectedMember
    ? loans.filter((loan) => !loan.returnedAt && loan.memberId === selectedMember.id).length
    : 0

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!bookId) return setError('Choose a book to issue.')
    if (!memberId) return setError('Choose the member who is borrowing the book.')
    if (!dueDate) return setError('Choose a due date.')
    if (dueDate < today) return setError('The due date cannot be in the past.')

    const result = onIssue(bookId, memberId, dueDate)
    if (result) setError(result)
    else onClose()
  }

  return (
    <Modal
      title="Issue a book"
      description="Choose a title and a member. The copy leaves the shelf when you confirm."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} noValidate>
        {availableBooks.length === 0 && (
          <p className="callout">
            <AlertCircle size={15} /> Every copy in the catalog is on loan. Add a title or wait for a return.
          </p>
        )}
        {activeMembers.length === 0 && (
          <p className="callout">
            <AlertCircle size={15} /> There are no active members. Register a member first.
          </p>
        )}

        <div className="form-grid">
          <div className="field field--wide">
            <label htmlFor="issue-book">Book</label>
            <div className="select-wrap select-wrap--field">
              <select
                id="issue-book"
                value={bookId}
                onChange={(event) => {
                  setBookId(event.target.value)
                  setError(null)
                }}
                autoFocus
              >
                <option value="" disabled>Choose a title…</option>
                {availableBooks.map((book) => (
                  <option key={book.id} value={book.id}>
                    {book.title} — {book.author} ({book.copiesAvailable} available)
                  </option>
                ))}
              </select>
              <ChevronDown size={15} aria-hidden="true" />
            </div>
          </div>

          {selectedBook && (
            <div className="issue-preview field--wide">
              <div className="issue-preview__cover">
                <BookCover book={selectedBook} size="sm" />
              </div>
              <div>
                <strong>{selectedBook.title}</strong>
                <span>{selectedBook.author} · {selectedBook.category}</span>
                <small>
                  Shelf {selectedBook.shelf} · {selectedBook.copiesAvailable} of {selectedBook.copiesTotal}{' '}
                  copies available
                </small>
              </div>
            </div>
          )}

          <div className="field field--wide">
            <label htmlFor="issue-member">Member</label>
            <div className="select-wrap select-wrap--field">
              <select
                id="issue-member"
                value={memberId}
                onChange={(event) => {
                  setMemberId(event.target.value)
                  setError(null)
                }}
              >
                <option value="" disabled>Choose a member…</option>
                {activeMembers.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name} · {member.email}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} aria-hidden="true" />
            </div>
            {selectedMember && (
              <span className="field__hint">
                {selectedMember.name} currently has {memberActiveLoans}{' '}
                {memberActiveLoans === 1 ? 'book' : 'books'} on loan.
              </span>
            )}
          </div>

          <div className="field field--wide">
            <label htmlFor="issue-due">Due date</label>
            <div className="due-row">
              <input
                id="issue-due"
                type="date"
                min={today}
                value={dueDate}
                onChange={(event) => {
                  setDueDate(event.target.value)
                  setError(null)
                }}
              />
              <div className="due-presets" role="group" aria-label="Quick due date">
                {PRESETS.map((days) => {
                  const presetDate = addDays(today, days)
                  return (
                    <button
                      key={days}
                      type="button"
                      className={`chip ${dueDate === presetDate ? 'is-active' : ''}`}
                      aria-pressed={dueDate === presetDate}
                      onClick={() => {
                        setDueDate(presetDate)
                        setError(null)
                      }}
                    >
                      {days} days
                    </button>
                  )
                })}
              </div>
            </div>
            {dueDate && dueDate >= today && (
              <span className="field__hint">Due back on {formatDate(dueDate)}.</span>
            )}
          </div>
        </div>

        {error && (
          <p className="form-error" role="alert">
            <AlertCircle size={15} /> {error}
          </p>
        )}

        <div className="modal__foot">
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn--primary"
            disabled={availableBooks.length === 0 || activeMembers.length === 0}
          >
            Confirm loan
          </button>
        </div>
      </form>
    </Modal>
  )
}
