import type { LoanStatus } from '../types'
import { STATUS_LABEL } from '../utils'

const LOAN_CLASS: Record<LoanStatus, string> = {
  active: 'pill--neutral',
  'due-soon': 'pill--due-soon',
  overdue: 'pill--overdue',
  returned: 'pill--returned',
}

export function LoanStatusPill({ status }: { status: LoanStatus }) {
  return (
    <span className={`pill ${LOAN_CLASS[status]}`}>
      <span className="pill__dot" />
      {STATUS_LABEL[status]}
    </span>
  )
}
