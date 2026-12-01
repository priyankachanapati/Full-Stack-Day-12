import { useCallback, useEffect, useRef } from 'react'
import type { MouseEvent } from 'react'
import { UserSelect } from './components/UserSelect'
import { useHashRoute } from './hooks/useHashRoute'
import { useUsers } from './hooks/useUsers'
import { NotFoundPage } from './pages/NotFoundPage'
import { TicketDetailPage } from './pages/TicketDetailPage'
import { TicketsPage } from './pages/TicketsPage'

export default function App() {
  const route = useHashRoute()
  const { users, selectedUserId, status, error, selectUser, retry } = useUsers()

  const mainRef = useRef<HTMLElement | null>(null)
  const headingRef = useRef<HTMLHeadingElement | null>(null)

  const routeKey = route.name === 'detail' ? `detail-${route.id}` : route.name
  const previousRouteKey = useRef(routeKey)

  const focusMain = useCallback((event: MouseEvent<HTMLAnchorElement>): void => {
    event.preventDefault()
    mainRef.current?.focus()
  }, [])

  // Moves focus to the new page heading after navigation, but not on the first load.
  useEffect(() => {
    if (previousRouteKey.current === routeKey) return
    previousRouteKey.current = routeKey
    headingRef.current?.focus()
  }, [routeKey])

  return (
    <>
      <a className="skip-link" href="#main" onClick={focusMain}>
        Skip to main content
      </a>
      <header className="site-header">
        <nav aria-label="Main navigation" className="site-nav">
          <a href="#/">Tickets</a>
        </nav>
        <UserSelect
          users={users}
          selectedUserId={selectedUserId}
          status={status}
          error={error}
          onSelect={selectUser}
          onRetry={retry}
        />
      </header>
      <main id="main" ref={mainRef} tabIndex={-1}>
        {route.name === 'list' && (
          <TicketsPage headingRef={headingRef} users={users} actingUserId={selectedUserId} />
        )}
        {route.name === 'detail' && (
          <TicketDetailPage
            key={route.id}
            ticketId={route.id}
            headingRef={headingRef}
            users={users}
            actingUserId={selectedUserId}
          />
        )}
        {route.name === 'notFound' && <NotFoundPage headingRef={headingRef} />}
      </main>
    </>
  )
}