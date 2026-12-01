import type { Ticket } from '../types/ticket'
import { formatDate } from './formatDate'
import { PriorityBadge } from './PriorityBadge'
import { StatusBadge } from './StatusBadge'

export interface TicketDetailProps {
  ticket: Ticket
  requester: string
}

export function TicketDetail({ ticket, requester }: TicketDetailProps) {
  return (
    <section aria-labelledby="details-heading" className="panel">
      <h2 id="details-heading">Details</h2>
      <p className="description">{ticket.description}</p>
      <dl>
        <dt>Status</dt>
        <dd><StatusBadge status={ticket.status} /></dd>
        <dt>Priority</dt>
        <dd><PriorityBadge priority={ticket.priority} /></dd>
        <dt>Requester</dt>
        <dd>{requester}</dd>
        <dt>Created</dt>
        <dd>{formatDate(ticket.created_at)}</dd>
        <dt>Updated</dt>
        <dd>{formatDate(ticket.updated_at)}</dd>
      </dl>
    </section>
  )
}
