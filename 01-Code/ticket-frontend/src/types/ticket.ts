export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed'
export type TicketPriority = 'low' | 'medium' | 'high'

export interface Ticket {
  id: number
  title: string
  description: string
  status: TicketStatus
  priority: TicketPriority
  requester_id: number
  requester_name: string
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
  author_name: string
  body: string
  created_at: string
}

export interface User {
  id: number
  name: string
  email: string
  role: 'employee' | 'agent'
}

export interface RegisterInput {
  name: string
  email: string
  password: string
}

export interface Token {
  access_token: string
  token_type: string
  expires_in: number
}

export interface TicketCreateInput {
  title: string
  description: string
  priority?: TicketPriority
}

export interface CommentCreateInput {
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
