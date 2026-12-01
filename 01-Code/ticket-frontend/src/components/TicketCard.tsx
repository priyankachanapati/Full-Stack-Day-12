import { memo } from 'react'
import type { Ticket } from '../types/ticket'
import { formatDate } from './formatDate'
import { PriorityBadge } from './PriorityBadge'
import { StatusBadge } from './StatusBadge'

export interface TicketCardProps {
  ticket: Ticket
  requester: string
}

export const TicketCard = memo(function TicketCard({ ticket, requester }: TicketCardProps) {
  return (
    <article className="ticket-card">
      <h3><a href={`#/tickets/${ticket.id}`}>{ticket.title}</a></h3>
      <p className="badges">
        <StatusBadge status={ticket.status} /> <PriorityBadge priority={ticket.priority} />
      </p>
      <p className="meta">#{ticket.id} · {requester} · updated {formatDate(ticket.updated_at)}</p>
    </article>
  )
})
