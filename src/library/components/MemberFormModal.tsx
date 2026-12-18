import { useState, type FormEvent } from 'react'
import { AlertCircle } from 'lucide-react'
import type { Member, MemberInput } from '../types'
import { Modal } from './Modal'

interface MemberFormModalProps {
  member?: Member
  onClose: () => void
  onSave: (input: MemberInput, id?: string) => string | null
}

export function MemberFormModal({ member, onClose, onSave }: MemberFormModalProps) {
  const [name, setName] = useState(member?.name ?? '')
  const [email, setEmail] = useState(member?.email ?? '')
  const [phone, setPhone] = useState(member?.phone ?? '')
  const [status, setStatus] = useState<'active' | 'suspended'>(member?.status ?? 'active')
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const cleanName = name.trim()
    const cleanEmail = email.trim().toLowerCase()

    if (!cleanName) return setError('Add the member’s full name.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return setError('Enter a valid email address, such as name@example.com.')
    }

    const result = onSave(
      {
        name: cleanName,
        email: cleanEmail,
        phone: phone.trim(),
        status,
      },
      member?.id,
    )
    if (result) setError(result)
    else onClose()
  }

  return (
    <Modal
      title={member ? 'Edit member' : 'Register a member'}
      description={
        member
          ? 'Keep contact details and borrowing status up to date.'
          : 'New members can borrow books as soon as they are registered.'
      }
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <div className="field field--wide">
            <label htmlFor="member-name">Full name</label>
            <input
              id="member-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Noor Hassan"
              autoFocus
            />
          </div>

          <div className="field field--wide">
            <label htmlFor="member-email">Email</label>
            <input
              id="member-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@example.com"
            />
          </div>

          <div className="field field--wide">
            <label htmlFor="member-phone">Phone <span className="optional">optional</span></label>
            <input
              id="member-phone"
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="(415) 555-0100"
            />
          </div>

          <div className="field field--wide">
            <label htmlFor="member-status">Borrowing status</label>
            <select
              id="member-status"
              value={status}
              onChange={(event) => setStatus(event.target.value as 'active' | 'suspended')}
            >
              <option value="active">Active — can borrow books</option>
              <option value="suspended">Suspended — cannot borrow new books</option>
            </select>
            <span className="field__hint">
              Suspended members can still return books they already have out.
            </span>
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
            {member ? 'Save changes' : 'Register member'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
