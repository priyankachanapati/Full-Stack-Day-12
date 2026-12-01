import type {
  Comment,
  CommentCreateInput,
  PaginationState,
  StatusUpdateInput,
  Ticket,
  TicketCreateInput,
  TicketFilters,
  TicketPage,
  User,
} from '../types/ticket'
import { request } from './api'

function ticketPath(id: number): string {
  if (!Number.isInteger(id)) {
    throw new Error('Ticket id must be an integer')
  }
  return `/tickets/${id}`
}

export function listUsers(signal?: AbortSignal): Promise<User[]> {
  return request<User[]>('/users', { signal })
}

export function listTickets(
  query: TicketFilters & PaginationState,
  signal?: AbortSignal,
): Promise<TicketPage> {
  const params = new URLSearchParams()
  if (query.status !== undefined) params.set('status', query.status)
  if (query.priority !== undefined) params.set('priority', query.priority)
  params.set('limit', String(query.limit))
  params.set('offset', String(query.offset))

  return request<TicketPage>(`/tickets?${params.toString()}`, { signal })
}

export function createTicket(input: TicketCreateInput, signal?: AbortSignal): Promise<Ticket> {
  return request<Ticket>('/tickets', { method: 'POST', body: input, signal })
}

export function getTicket(id: number, signal?: AbortSignal): Promise<Ticket> {
  return request<Ticket>(ticketPath(id), { signal })
}

export function updateTicketStatus(
  id: number,
  input: StatusUpdateInput,
  signal?: AbortSignal,
): Promise<Ticket> {
  return request<Ticket>(`${ticketPath(id)}/status`, { method: 'PATCH', body: input, signal })
}

export function listComments(id: number, signal?: AbortSignal): Promise<Comment[]> {
  return request<Comment[]>(`${ticketPath(id)}/comments`, { signal })
}

export function createComment(
  id: number,
  input: CommentCreateInput,
  signal?: AbortSignal,
): Promise<Comment> {
  return request<Comment>(`${ticketPath(id)}/comments`, { method: 'POST', body: input, signal })
}
