import type { RefObject } from 'react'
import { CommentForm } from '../components/CommentForm'
import { CommentList } from '../components/CommentList'
import { EmptyState } from '../components/EmptyState'
import { ErrorState } from '../components/ErrorState'
import { LoadingState } from '../components/LoadingState'
import { StatusChange } from '../components/StatusChange'
import { TicketDetail } from '../components/TicketDetail'
import { userName } from '../components/userName'
import { useTicket } from '../hooks/useTicket'
import type { User } from '../types/ticket'

export interface TicketDetailPageProps {
  ticketId: number
  headingRef: RefObject<HTMLHeadingElement | null>
  users: User[]
  actingUserId: number | null
}

export function TicketDetailPage({ ticketId, headingRef, users, actingUserId }: TicketDetailPageProps) {
  const { ticket, comments, changeStatus, addComment } = useTicket(ticketId)
  const data = ticket.data
  const heading = data?.title ?? `Ticket ${ticketId}`

  return (
    <>
      <title>{`${heading} – Support tickets`}</title>
      <p><a href="#/">Back to all tickets</a></p>
      <h1 ref={headingRef} tabIndex={-1}>{heading}</h1>
      {ticket.status === 'loading' && !data && <LoadingState message="Loading ticket…" />}
      {ticket.error && (
        <ErrorState message={ticket.error.detail} onRetry={ticket.error.status === 404 ? undefined : ticket.reload} />
      )}
      {data && (
        <>
          <TicketDetail ticket={data} requester={userName(users, data.requester_id)} />
          <StatusChange ticket={data} onChange={changeStatus} />
          <section aria-labelledby="comments-heading" className="panel">
            <h2 id="comments-heading">Comments</h2>
            {comments.status === 'loading' && !comments.data && <LoadingState message="Loading comments…" />}
            {comments.error && <ErrorState message={comments.error.detail} onRetry={comments.reload} />}
            {comments.data?.length === 0 && <EmptyState message="No comments yet." />}
            {comments.data && comments.data.length > 0 && <CommentList comments={comments.data} users={users} />}
            <CommentForm authorId={actingUserId} onAdd={addComment} />
          </section>
        </>
      )}
    </>
  )
}
