import { useMemo, useState } from 'react'
import { BookOpen, ChevronDown, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import type { Book } from '../types'
import { formatDate } from '../utils'
import { BookCover } from './BookCover'

interface CatalogProps {
  books: Book[]
  onIssue: (bookId: string) => void
  onAdd: () => void
  onEdit: (book: Book) => void
  onDelete: (book: Book) => void
}

type AvailabilityFilter = 'all' | 'available' | 'out'

export function Catalog({ books, onIssue, onAdd, onEdit, onDelete }: CatalogProps) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [availability, setAvailability] = useState<AvailabilityFilter>('all')

  const categories = useMemo(
    () => [...new Set(books.map((book) => book.category))].sort((a, b) => a.localeCompare(b)),
    [books],
  )

  const totalCopies = useMemo(
    () => books.reduce((sum, book) => sum + book.copiesTotal, 0),
    [books],
  )
  const availableCopies = useMemo(
    () => books.reduce((sum, book) => sum + book.copiesAvailable, 0),
    [books],
  )

  const filteredBooks = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return books.filter((book) => {
      if (category !== 'all' && book.category !== category) return false
      if (availability === 'available' && book.copiesAvailable === 0) return false
      if (availability === 'out' && book.copiesAvailable > 0) return false
      if (!needle) return true
      return [book.title, book.author, book.isbn, book.category, book.shelf]
        .join(' ')
        .toLowerCase()
        .includes(needle)
    })
  }, [books, query, category, availability])

  const hasFilters = query.trim() !== '' || category !== 'all' || availability !== 'all'

  const clearFilters = () => {
    setQuery('')
    setCategory('all')
    setAvailability('all')
  }

  return (
    <div className="view">
      <header className="page-head">
        <div>
          <p className="eyebrow">Collection</p>
          <h1>Catalog</h1>
          <p className="page-sub">
            {books.length} {books.length === 1 ? 'title' : 'titles'} · {totalCopies} copies ·{' '}
            {availableCopies} on the shelf
          </p>
        </div>
        <div className="head-actions">
          <button type="button" className="btn btn--primary" onClick={onAdd}>
            <Plus size={16} /> Add a title
          </button>
        </div>
      </header>

      <div className="toolbar" role="search">
        <div className="search-box">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by title, author, ISBN, or shelf…"
            aria-label="Search the catalog"
          />
        </div>

        <div className="select-wrap">
          <label className="sr-only" htmlFor="catalog-category">Filter by category</label>
          <select
            id="catalog-category"
            className="select"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="all">All categories</option>
            {categories.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
          <ChevronDown size={14} aria-hidden="true" />
        </div>

        <div className="select-wrap">
          <label className="sr-only" htmlFor="catalog-availability">Filter by availability</label>
          <select
            id="catalog-availability"
            className="select"
            value={availability}
            onChange={(event) => setAvailability(event.target.value as AvailabilityFilter)}
          >
            <option value="all">Any availability</option>
            <option value="available">On the shelf</option>
            <option value="out">All copies on loan</option>
          </select>
          <ChevronDown size={14} aria-hidden="true" />
        </div>

        {hasFilters && (
          <button type="button" className="btn btn--ghost btn--sm" onClick={clearFilters}>
            <X size={14} /> Clear
          </button>
        )}
        <span className="toolbar__count">
          {filteredBooks.length} {filteredBooks.length === 1 ? 'title' : 'titles'}
        </span>
      </div>

      {filteredBooks.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state__icon"><BookOpen size={26} /></span>
          <h2>No titles match those filters</h2>
          <p>Try a different search word, or clear the filters to see the whole collection.</p>
          {hasFilters && (
            <button type="button" className="btn btn--secondary" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="book-grid">
          {filteredBooks.map((book) => {
            const out = book.copiesAvailable === 0
            const low = !out && book.copiesAvailable <= Math.max(1, Math.floor(book.copiesTotal / 3))
            const availabilityClass = out ? 'pill--overdue' : low ? 'pill--due-soon' : 'pill--available'
            const availabilityText = out
              ? 'All copies on loan'
              : low
                ? `Only ${book.copiesAvailable} left`
                : `${book.copiesAvailable} of ${book.copiesTotal} available`

            return (
              <article className="book-card" key={book.id}>
                <div className="book-card__cover">
                  <BookCover book={book} />
                </div>
                <div className="book-card__body">
                  <div className="book-card__top">
                    <span className="book-card__cat">{book.category}</span>
                    <span className={`pill ${availabilityClass}`}>
                      <span className="pill__dot" />
                      {availabilityText}
                    </span>
                  </div>
                  <h3>{book.title}</h3>
                  <p className="book-card__author">{book.author}</p>
                  <p className="book-card__desc">{book.description || 'No description added yet.'}</p>
                  <div className="book-card__meta">
                    <span>Shelf {book.shelf}</span>
                    <span>{book.year}</span>
                    <span>Added {formatDate(book.addedAt)}</span>
                  </div>
                  <div className="book-card__actions">
                    <button
                      type="button"
                      className="btn btn--soft btn--sm"
                      onClick={() => onIssue(book.id)}
                      disabled={out}
                      title={out ? 'All copies are currently on loan.' : `Issue ${book.title}`}
                    >
                      <BookOpen size={14} /> {out ? 'All copies out' : 'Issue'}
                    </button>
                    <span className="spacer" />
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => onEdit(book)}
                      aria-label={`Edit ${book.title}`}
                      title="Edit title"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn icon-btn--danger"
                      onClick={() => onDelete(book)}
                      aria-label={`Delete ${book.title}`}
                      title="Delete title"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
