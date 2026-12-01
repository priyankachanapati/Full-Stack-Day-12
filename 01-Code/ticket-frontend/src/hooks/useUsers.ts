import { useState } from 'react'
import { listUsers } from '../services/ticketService'
import type { User } from '../types/ticket'
import { useRequest } from './useRequest'

const noUsers: User[] = []

export function useUsers() {
  const { data, status, error, reload } = useRequest('users', listUsers)
  const [chosenId, setChosenId] = useState<number | null>(null)
  const users = data ?? noUsers
  const chosen = users.find((user) => user.id === chosenId) ?? users[0]

  return {
    users,
    selectedUserId: chosen?.id ?? null,
    status,
    error: error?.detail ?? null,
    selectUser: setChosenId,
    retry: reload,
  }
}
