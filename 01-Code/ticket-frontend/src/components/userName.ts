import type { User } from '../types/ticket'

export function userName(users: User[], id: number): string {
  return users.find((user) => user.id === id)?.name ?? `User ${id}`
}
