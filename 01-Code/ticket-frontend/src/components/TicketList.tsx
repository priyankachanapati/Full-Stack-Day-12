import type { Ticket, User } from '../types/ticket'
import { TicketCard } from './TicketCard'
import { userName } from './userName'

export interface TicketListProps {
  tickets: Ticket[]
  users: User[]
}

export function TicketList({ tickets, users }: TicketListProps) {
  return (
    <ul className="plain-list">
      {tickets.map((ticket) => (
        <li key={ticket.id}>
          <TicketCard ticket={ticket} requester={userName(users, ticket.requester_id)} />
        </li>
      ))}
    </ul>
  )
}
