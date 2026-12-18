import type { Book } from '../types'

interface BookCoverProps {
  book: Pick<Book, 'title' | 'author' | 'cover'>
  size?: 'xs' | 'sm' | 'md'
}

export function BookCover({ book, size = 'md' }: BookCoverProps) {
  const className = [
    'book-cover',
    `cover--${book.cover}`,
    size === 'xs' ? 'book-cover--xs' : size === 'sm' ? 'book-cover--sm' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={className} title={`${book.title} by ${book.author}`} aria-hidden="true">
      <span className="book-cover__imprint">Folio editions</span>
      <span className="book-cover__content">
        <span className="book-cover__title">{book.title}</span>
        <span className="book-cover__rule" />
        <span className="book-cover__author">{book.author}</span>
      </span>
      <span className="book-cover__monogram">{book.title.trim().charAt(0).toUpperCase()}</span>
    </div>
  )
}
