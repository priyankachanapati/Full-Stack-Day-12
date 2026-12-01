import { useCallback } from 'react'
import { createComment, getTicket, listComments, updateTicketStatus } from '../services/ticketService'
import type { TicketStatus } from '../types/ticket'
import { useRequest } from './useRequest'

export function useTicket(id: number) {
  const loadTicket = useCallback((signal: AbortSignal) => getTicket(id, signal), [id])
  const loadComments = useCallback((signal: AbortSignal) => listComments(id, signal), [id])
  const ticket = useRequest(`ticket-${id}`, loadTicket, true)
  const comments = useRequest(`comments-${id}`, loadComments, true)
  const { reload: reloadTicket } = ticket
  const { reload: reloadComments } = comments

  // The ticket is reloaded after a failure too, because a conflict means our copy is out of date.
  const changeStatus = useCallback(
    async (status: TicketStatus) => {
      try {
        await updateTicketStatus(id, { status })
      } finally {
        reloadTicket()
      }
    },
    [id, reloadTicket],
  )

  const addComment = useCallback(
    async (authorId: number, body: string) => {
      await createComment(id, { author_id: authorId, body })
      reloadComments()
    },
    [id, reloadComments],
  )

  return { ticket, comments, changeStatus, addComment }
}
