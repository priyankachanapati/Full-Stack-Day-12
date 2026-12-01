import type { Comment, User } from '../types/ticket'
import { formatDate } from './formatDate'
import { userName } from './userName'

export interface CommentListProps {
  comments: Comment[]
  users: User[]
}

export function CommentList({ comments, users }: CommentListProps) {
  return (
    <ul className="plain-list">
      {comments.map((comment) => (
        <li key={comment.id} className="comment">
          <p className="description">{comment.body}</p>
          <p className="meta">{userName(users, comment.author_id)} · {formatDate(comment.created_at)}</p>
        </li>
      ))}
    </ul>
  )
}
