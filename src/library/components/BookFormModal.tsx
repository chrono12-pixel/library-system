import { useId, useState, type FormEvent } from 'react'
import { AlertCircle, BookOpen } from 'lucide-react'
import { COVER_TONES, DEFAULT_CATEGORIES } from '../data'
import type { Book, BookInput, CoverTone } from '../types'
import { Modal } from './Modal'

interface BookFormModalProps {
  book?: Book
  categories: string[]
  onClose: () => void
  onSave: (input: BookInput, id?: string) => string | null
}

export function BookFormModal({ book, categories, onClose, onSave }: BookFormModalProps) {
  const listId = useId()
  const currentYear = new Date().getFullYear()
  const [title, setTitle] = useState(book?.title ?? '')
  const [author, setAuthor] = useState(book?.author ?? '')
  const [isbn, setIsbn] = useState(book?.isbn ?? '')
  const [category, setCategory] = useState(book?.category ?? 'Fiction')
  const [year, setYear] = useState(String(book?.year ?? currentYear))
  const [copiesTotal, setCopiesTotal] = useState(String(book?.copiesTotal ?? 1))
  const [shelf, setShelf] = useState(book?.shelf ?? '')
  const [cover, setCover] = useState<CoverTone>(book?.cover ?? 'forest')
  const [description, setDescription] = useState(book?.description ?? '')
  const [error, setError] = useState<string | null>(null)

  const categoryOptions = [...new Set([...DEFAULT_CATEGORIES, ...categories, category].filter(Boolean))].sort(
    (a, b) => a.localeCompare(b),
  )

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const cleanTitle = title.trim()
    const cleanAuthor = author.trim()
    const cleanCategory = category.trim()
    const copies = Number(copiesTotal)
    const parsedYear = Number(year)

    if (!cleanTitle) return setError('Add a title for the book.')
    if (!cleanAuthor) return setError('Add the author’s name.')
    if (!cleanCategory) return setError('Choose or type a category.')
    if (!Number.isInteger(copies) || copies < 1 || copies > 99) {
      return setError('Copies must be a whole number between 1 and 99.')
    }
    if (!Number.isInteger(parsedYear) || parsedYear < 1000 || parsedYear > currentYear + 1) {
      return setError(`Year must be a whole number between 1000 and ${currentYear + 1}.`)
    }

    const result = onSave(
      {
        title: cleanTitle,
        author: cleanAuthor,
        isbn: isbn.trim(),
        category: cleanCategory,
        year: parsedYear,
        copiesTotal: copies,
        shelf: shelf.trim().toUpperCase() || 'General',
        cover,
        description: description.trim(),
      },
      book?.id,
    )
    if (result) setError(result)
    else onClose()
  }

  return (
    <Modal
      title={book ? 'Edit title' : 'Add a title'}
      description={
        book
          ? 'Update the book details. Copies on loan are kept in place.'
          : 'Add a book to the catalog. It can be issued as soon as it is saved.'
      }
      size="lg"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <div className="field field--wide">
            <label htmlFor="book-title">Title</label>
            <input
              id="book-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. The Left Hand of Darkness"
              autoFocus
            />
          </div>

          <div className="field">
            <label htmlFor="book-author">Author</label>
            <input
              id="book-author"
              value={author}
              onChange={(event) => setAuthor(event.target.value)}
              placeholder="e.g. Ursula K. Le Guin"
            />
          </div>

          <div className="field">
            <label htmlFor="book-category">Category</label>
            <input
              id="book-category"
              list={listId}
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              placeholder="e.g. Science Fiction"
            />
            <datalist id={listId}>
              {categoryOptions.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
          </div>

          <div className="field">
            <label htmlFor="book-isbn">ISBN <span className="optional">optional</span></label>
            <input
              id="book-isbn"
              value={isbn}
              onChange={(event) => setIsbn(event.target.value)}
              placeholder="9780000000000"
              inputMode="numeric"
            />
          </div>

          <div className="field">
            <label htmlFor="book-year">Published</label>
            <input
              id="book-year"
              type="number"
              min={1000}
              max={currentYear + 1}
              value={year}
              onChange={(event) => setYear(event.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="book-copies">Copies owned</label>
            <input
              id="book-copies"
              type="number"
              min={1}
              max={99}
              value={copiesTotal}
              onChange={(event) => setCopiesTotal(event.target.value)}
            />
            {book && (
              <span className="field__hint">
                {book.copiesAvailable} of {book.copiesTotal} are on the shelf right now.
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="book-shelf">Shelf code</label>
            <input
              id="book-shelf"
              value={shelf}
              onChange={(event) => setShelf(event.target.value)}
              placeholder="e.g. SF-LEG"
            />
          </div>

          <div className="field field--wide">
            <span className="field__label">Cover style</span>
            <div className="covers-row" role="group" aria-label="Cover style">
              {COVER_TONES.map((tone) => (
                <button
                  key={tone}
                  type="button"
                  className={`cover-swatch cover--${tone} ${cover === tone ? 'is-selected' : ''}`}
                  aria-label={`${tone} cover`}
                  aria-pressed={cover === tone}
                  title={tone}
                  onClick={() => setCover(tone)}
                >
                  <BookOpen size={13} />
                </button>
              ))}
            </div>
          </div>

          <div className="field field--wide">
            <label htmlFor="book-description">Description <span className="optional">optional</span></label>
            <textarea
              id="book-description"
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="A short note about the book for the catalog."
            />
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
          <button type="submit" className="btn btn--primary">
            {book ? 'Save changes' : 'Add to catalog'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
