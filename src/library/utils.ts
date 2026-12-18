import type { Loan, LoanStatus } from './types'

const pad = (value: number) => String(value).padStart(2, '0')

/** Local calendar date as YYYY-MM-DD. */
export function dateKey(date = new Date()): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function parseDateKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, (month ?? 1) - 1, day ?? 1)
}

/** Shift a YYYY-MM-DD date by a number of days. */
export function addDays(key: string, days: number): string {
  const date = parseDateKey(key)
  date.setDate(date.getDate() + days)
  return dateKey(date)
}

/** Whole days from today until a due date. Negative means overdue. */
export function daysUntil(dueDate: string, today = dateKey()): number {
  const ms = parseDateKey(dueDate).getTime() - parseDateKey(today).getTime()
  return Math.round(ms / 86_400_000)
}

export function formatDate(key: string, withYear = true): string {
  return parseDateKey(key).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(withYear ? { year: 'numeric' } : {}),
  })
}

export function formatLongDate(date = new Date()): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
}

export function loanStatus(loan: Loan, today = dateKey()): LoanStatus {
  if (loan.returnedAt) return 'returned'
  const remaining = daysUntil(loan.dueDate, today)
  if (remaining < 0) return 'overdue'
  if (remaining <= 3) return 'due-soon'
  return 'active'
}

export function dueLabel(loan: Loan, today = dateKey()): string {
  if (loan.returnedAt) return `Returned ${formatDate(loan.returnedAt)}`
  const remaining = daysUntil(loan.dueDate, today)
  if (remaining < 0) {
    const late = Math.abs(remaining)
    return `${late} ${late === 1 ? 'day' : 'days'} overdue`
  }
  if (remaining === 0) return 'Due today'
  if (remaining === 1) return 'Due tomorrow'
  return `Due in ${remaining} days`
}

export const STATUS_LABEL: Record<LoanStatus, string> = {
  active: 'On loan',
  'due-soon': 'Due soon',
  overdue: 'Overdue',
  returned: 'Returned',
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function avatarTone(id: string): number {
  let sum = 0
  for (let i = 0; i < id.length; i += 1) sum += id.charCodeAt(i)
  return sum % 6
}

export function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}
