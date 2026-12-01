import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { User } from '../types/ticket'
import { UserSelect } from './UserSelect'
import type { UserSelectProps } from './UserSelect'

const firstUser: User = { id: 1, name: 'Ada Lovelace', email: 'ada@example.test' }
const secondUser: User = { id: 2, name: 'Grace Hopper', email: 'grace@example.test' }

function renderSelect(overrides: Partial<UserSelectProps> = {}): UserSelectProps {
  const props: UserSelectProps = {
    users: [],
    selectedUserId: null,
    status: 'loading',
    error: null,
    onSelect: vi.fn<(id: number) => void>(),
    onRetry: vi.fn<() => void>(),
    ...overrides,
  }

  render(<UserSelect {...props} />)
  return props
}

describe('UserSelect', () => {
  it('labels the select and explains loading with an output element', () => {
    renderSelect()

    const select = screen.getByRole('combobox', { name: 'Acting as' })
    const message = screen.getByText('Loading users…')

    expect(select).toBeDisabled()
    expect(message).toHaveProperty('tagName', 'OUTPUT')
    expect(select.getAttribute('aria-describedby')).toBe(message.id)
  })

  it('lists users and reports the chosen user', async () => {
    const user = userEvent.setup()
    const props = renderSelect({
      status: 'success',
      users: [firstUser, secondUser],
      selectedUserId: firstUser.id,
    })

    const select = screen.getByRole('combobox', { name: 'Acting as' })
    expect(select).toHaveValue(String(firstUser.id))
    expect(screen.getByRole('option', { name: secondUser.name })).toBeInTheDocument()

    await user.selectOptions(select, String(secondUser.id))

    expect(props.onSelect).toHaveBeenCalledTimes(1)
    expect(props.onSelect).toHaveBeenCalledWith(secondUser.id)
  })

  it('explains an empty user list instead of showing a bare select', () => {
    renderSelect({ status: 'success', users: [] })

    expect(screen.getByText(/no users available/i)).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Acting as' })).toBeDisabled()
  })

  it('shows the error, wires it to the select, and retries', async () => {
    const user = userEvent.setup()
    const props = renderSelect({ status: 'error', error: 'Could not load users' })

    const select = screen.getByRole('combobox', { name: 'Acting as' })
    const alert = screen.getByRole('alert')

    expect(select).toHaveAttribute('aria-invalid', 'true')
    expect(select.getAttribute('aria-describedby')).toBe(alert.id)
    expect(alert).toHaveTextContent('Could not load users')

    await user.click(screen.getByRole('button', { name: 'Retry' }))

    expect(props.onRetry).toHaveBeenCalledTimes(1)
  })
})
