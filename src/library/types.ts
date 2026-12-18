export type View = 'dashboard' | 'catalog' | 'members' | 'loans'

export type CoverTone =
  | 'forest'
  | 'clay'
  | 'navy'
  | 'mustard'
  | 'plum'
  | 'teal'
  | 'rose'
  | 'sand'
  | 'ink'
  | 'olive'

export interface Book {
  id: string
  title: string
  author: string
  isbn: string
  category: string
  year: number
  copiesTotal: number
  copiesAvailable: number
  shelf: string
  cover: CoverTone
  description: string
  addedAt: string
}

export interface Member {
  id: string
  name: string
  email: string
  phone: string
  joinedAt: string
  status: 'active' | 'suspended'
}

export interface Loan {
  id: string
  bookId: string
  memberId: string
  borrowedAt: string
  dueDate: string
  returnedAt: string | null
  renewals: number
}

export interface LibraryState {
  books: Book[]
  members: Member[]
  loans: Loan[]
}

export type LoanStatus = 'active' | 'due-soon' | 'overdue' | 'returned'

export interface BookInput {
  title: string
  author: string
  isbn: string
  category: string
  year: number
  copiesTotal: number
  shelf: string
  cover: CoverTone
  description: string
}

export interface MemberInput {
  name: string
  email: string
  phone: string
  status: 'active' | 'suspended'
}

export type ModalState =
  | { type: 'book'; book?: Book }
  | { type: 'member'; member?: Member }
  | { type: 'issue'; bookId?: string; memberId?: string }
  | { type: 'delete-book'; book: Book }
  | { type: 'delete-member'; member: Member }
  | { type: 'reset' }
  | null

export interface ToastMessage {
  id: number
  message: string
  tone: 'success' | 'error' | 'info'
}
