import { useMemo, useState } from 'react'
import {
  BookOpen,
  CalendarDays,
  Mail,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react'
import type { Loan, Member } from '../types'
import { dateKey, formatDate, loanStatus } from '../utils'
import { Avatar } from './Avatar'

interface MembersProps {
  members: Member[]
  loans: Loan[]
  onIssue: (memberId: string) => void
  onAdd: () => void
  onEdit: (member: Member) => void
  onDelete: (member: Member) => void
}

type StatusFilter = 'all' | 'active' | 'suspended'

export function Members({ members, loans, onIssue, onAdd, onEdit, onDelete }: MembersProps) {
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const today = dateKey()

  const countsByMember = useMemo(() => {
    const counts = new Map<string, { active: number; overdue: number }>()
    for (const loan of loans) {
      if (loan.returnedAt) continue
      const current = counts.get(loan.memberId) ?? { active: 0, overdue: 0 }
      current.active += 1
      if (loanStatus(loan, today) === 'overdue') current.overdue += 1
      counts.set(loan.memberId, current)
    }
    return counts
  }, [loans, today])

  const activeMemberCount = members.filter((member) => member.status === 'active').length

  const filteredMembers = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return members.filter((member) => {
      if (statusFilter !== 'all' && member.status !== statusFilter) return false
      if (!needle) return true
      return [member.name, member.email, member.phone, member.id]
        .join(' ')
        .toLowerCase()
        .includes(needle)
    })
  }, [members, query, statusFilter])

  const hasFilters = query.trim() !== '' || statusFilter !== 'all'

  return (
    <div className="view">
      <header className="page-head">
        <div>
          <p className="eyebrow">People</p>
          <h1>Members</h1>
          <p className="page-sub">
            {members.length} {members.length === 1 ? 'member' : 'members'} · {activeMemberCount}{' '}
            in good standing
          </p>
        </div>
        <div className="head-actions">
          <button type="button" className="btn btn--primary" onClick={onAdd}>
            <Plus size={16} /> Register a member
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
            placeholder="Search by name, email, or phone…"
            aria-label="Search members"
          />
        </div>

        <div className="segmented" role="group" aria-label="Filter members by status">
          {(['all', 'active', 'suspended'] as const).map((status) => (
            <button
              key={status}
              type="button"
              className={`segmented__btn ${statusFilter === status ? 'is-active' : ''}`}
              aria-pressed={statusFilter === status}
              onClick={() => setStatusFilter(status)}
            >
              {status === 'all' ? 'Everyone' : status === 'active' ? 'Active' : 'Suspended'}
            </button>
          ))}
        </div>

        <span className="toolbar__count">
          {filteredMembers.length} {filteredMembers.length === 1 ? 'member' : 'members'}
        </span>
      </div>

      {filteredMembers.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state__icon"><Users size={26} /></span>
          <h2>No members match</h2>
          <p>
            {hasFilters
              ? 'Try a different search word or status filter.'
              : 'Register the first member to start lending books.'}
          </p>
          {hasFilters && (
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => {
                setQuery('')
                setStatusFilter('all')
              }}
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="members-grid">
          {filteredMembers.map((member) => {
            const counts = countsByMember.get(member.id) ?? { active: 0, overdue: 0 }
            const suspended = member.status === 'suspended'
            const hasActiveLoans = counts.active > 0

            return (
              <article className="member-card" key={member.id}>
                <div className="member-card__head">
                  <Avatar name={member.name} id={member.id} size="lg" />
                  <div className="member-card__identity">
                    <h3>{member.name}</h3>
                    <span className={`pill ${suspended ? 'pill--suspended' : 'pill--available'}`}>
                      <span className="pill__dot" />
                      {suspended ? 'Suspended' : 'Active'}
                    </span>
                  </div>
                  <span className="member-id">{member.id.toUpperCase()}</span>
                </div>

                <div className="member-card__contact">
                  <span><Mail size={14} /> {member.email}</span>
                  <span><Phone size={14} /> {member.phone || 'No phone number'}</span>
                  <span><CalendarDays size={14} /> Member since {formatDate(member.joinedAt)}</span>
                </div>

                <div className="member-card__stats">
                  <div className="mini-stat">
                    <strong>{counts.active}</strong>
                    <span>On loan</span>
                  </div>
                  <div className={`mini-stat ${counts.overdue > 0 ? 'is-alert' : ''}`}>
                    <strong>{counts.overdue}</strong>
                    <span>Overdue</span>
                  </div>
                </div>

                <div className="member-card__foot">
                  <button
                    type="button"
                    className="btn btn--soft btn--sm"
                    onClick={() => onIssue(member.id)}
                    disabled={suspended}
                    title={suspended ? 'Suspended members cannot borrow new books.' : `Issue a book to ${member.name}`}
                  >
                    <BookOpen size={14} /> Issue a book
                  </button>
                  <span className="spacer" />
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => onEdit(member)}
                    aria-label={`Edit ${member.name}`}
                    title="Edit member"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn--danger"
                    onClick={() => onDelete(member)}
                    disabled={hasActiveLoans}
                    aria-label={`Remove ${member.name}`}
                    title={hasActiveLoans ? 'Return all books before removing this member.' : 'Remove member'}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
