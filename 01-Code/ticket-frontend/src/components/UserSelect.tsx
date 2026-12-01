import { useId } from 'react'
import type { RequestStatus } from '../hooks/useRequest'
import type { User } from '../types/ticket'
import { EmptyState } from './EmptyState'
import { ErrorState } from './ErrorState'
import { LoadingState } from './LoadingState'

export interface UserSelectProps {
  users: User[]
  selectedUserId: number | null
  status: RequestStatus
  error: string | null
  onSelect: (id: number) => void
  onRetry: () => void
}

export function UserSelect({
  users,
  selectedUserId,
  status,
  error,
  onSelect,
  onRetry,
}: UserSelectProps) {
  const messageId = useId()
  const selectId = useId()
  const hasSelection =
    selectedUserId !== null && users.some((user) => user.id === selectedUserId)
  const unavailable = status !== 'success' || users.length === 0
  const placeholder =
    status === 'loading'
      ? 'Please wait'
      : status === 'error'
        ? 'Users unavailable'
        : 'Select a user'

  return (
    <div className="user-select">
      <label htmlFor={selectId}>Acting as</label>
      <select
        id={selectId}
        value={hasSelection ? String(selectedUserId) : ''}
        disabled={unavailable}
        aria-invalid={status === 'error'}
        aria-describedby={unavailable ? messageId : undefined}
        onChange={(event) => {
          const value = event.target.value
          const id = Number(value)
          if (value !== '' && users.some((user) => user.id === id)) {
            onSelect(id)
          }
        }}
      >
        <option value="">{placeholder}</option>
        {users.map((user) => (
          <option key={user.id} value={user.id}>
            {user.name}
          </option>
        ))}
      </select>
      {status === 'loading' && <LoadingState id={messageId} message="Loading users…" />}
      {status === 'error' && (
        <ErrorState id={messageId} message={error ?? 'Unable to load users.'} onRetry={onRetry} />
      )}
      {status === 'success' && users.length === 0 && (
        <EmptyState id={messageId} message="No users available. Users are added through the API." />
      )}
    </div>
  )
}
