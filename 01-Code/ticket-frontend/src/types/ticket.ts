export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed'
export type TicketPriority = 'low' | 'medium' | 'high'

export interface Ticket {
  id: number
  title: string
  description: string
  status: TicketStatus
  priority: TicketPriority
  requester_id: number
  allowed_transitions: TicketStatus[]
  created_at: string
  updated_at: string
}

export interface TicketPage {
  items: Ticket[]
  total: number
  limit: number
  offset: number
}

export interface Comment {
  id: number
  ticket_id: number
  author_id: number
  body: string
  created_at: string
}

export interface User {
  id: number
  name: string
  email: string
}

export interface TicketCreateInput {
  title: string
  description: string
  priority?: TicketPriority
  requester_id: number
}

export interface CommentCreateInput {
  author_id: number
  body: string
}

export interface StatusUpdateInput {
  status: TicketStatus
}

export interface FieldError {
  field: string
  message: string
}

export interface ProblemDetails {
  type: string
  title: string
  status: number
  detail: string
  errors?: FieldError[]
}

export interface TicketFilters {
  status?: TicketStatus
  priority?: TicketPriority
}

export interface PaginationState {
  limit: number
  offset: number
}
