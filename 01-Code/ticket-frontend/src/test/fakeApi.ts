import { setToken } from '../services/session'
import type { Comment, Ticket, TicketStatus, User } from '../types/ticket'

export const me: User = { id: 1, name: 'Ada Lovelace', email: 'ada@example.com', role: 'employee' }

export function makeTicket(changes: Partial<Ticket> = {}): Ticket {
  return {
    id: 7,
    title: 'Laptop does not start',
    description: 'Blinks twice',
    status: 'open',
    priority: 'high',
    requester_id: 1,
    requester_name: 'Ada Lovelace',
    allowed_transitions: ['in_progress', 'closed'],
    created_at: '2026-12-01T10:00:00Z',
    updated_at: '2026-12-01T10:00:00Z',
    ...changes,
  }
}

export interface Call {
  method: string
  path: string
  body: unknown
  authorization: string | null
}

type Handler = (call: Call) => Response | Promise<Response>

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status })
}

export function problem(status: number, detail: string, errors?: { field: string; message: string }[]): Response {
  return json({ type: '/problems/x', title: 'Problem', status, detail, errors }, status)
}

/** Replaces fetch only. Handlers are matched by "METHOD /path" and can be changed during a test. */
export function installFakeApi(signedIn = true) {
  setToken(signedIn ? 'test-token' : null)
  const calls: Call[] = []
  const state: { tickets: Ticket[]; comments: Comment[] } = { tickets: [makeTicket()], comments: [] }
  const overrides = new Map<string, Handler>()

  const defaults: [RegExp, Handler][] = [
    [/^GET \/users\/me$/, () => json(me)],
    [/^POST \/users$/, () => json(me, 201)],
    [/^POST \/token$/, () => json({ access_token: 'test-token', token_type: 'bearer', expires_in: 1800 })],
    [/^GET \/tickets\?/, () => json({ items: state.tickets, total: state.tickets.length, limit: 10, offset: 0 })],
    [/^GET \/tickets\/\d+$/, ({ path }) => {
      const found = state.tickets.find((t) => path === `/tickets/${t.id}`)
      return found ? json(found) : problem(404, 'Ticket was not found.')
    }],
    [/^GET \/tickets\/\d+\/comments$/, () => json(state.comments)],
    [/^POST \/tickets$/, ({ body }) => {
      const created = makeTicket({ ...(body as Partial<Ticket>), id: 8 })
      state.tickets = [created, ...state.tickets]
      return json(created, 201)
    }],
    [/^PATCH \/tickets\/\d+\/status$/, ({ body }) => {
      const { status } = body as { status: TicketStatus }
      const updated = makeTicket({ status, allowed_transitions: ['open', 'resolved'] })
      state.tickets = [updated]
      return json(updated)
    }],
    [/^POST \/tickets\/\d+\/comments$/, ({ body }) => {
      const input = body as { body: string }
      const created: Comment = { id: state.comments.length + 1, ticket_id: 7, author_id: 1, author_name: 'Ada Lovelace', created_at: '2026-12-01T11:00:00Z', ...input }
      state.comments = [...state.comments, created]
      return json(created, 201)
    }],
  ]

  vi.stubEnv('VITE_API_BASE_URL', 'http://api.test')
  vi.stubGlobal('fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
    const path = String(input).replace('http://api.test', '')
    const call: Call = {
      method: init?.method ?? 'GET',
      path,
      body: typeof init?.body === 'string' ? JSON.parse(init.body) : init?.body?.toString(),
      authorization: new Headers(init?.headers).get('Authorization'),
    }
    calls.push(call)
    const key = `${call.method} ${path}`
    const override = overrides.get(`${call.method} ${path.split('?')[0]}`)
    const handler = override ?? defaults.find(([pattern]) => pattern.test(key))?.[1]
    if (!handler) throw new Error(`Unexpected request ${key}`)
    return handler(call)
  })

  return { calls, state, on: (key: string, handler: Handler) => overrides.set(key, handler), off: (key: string) => overrides.delete(key) }
}

export function deferred() {
  let resolve: (response: Response) => void = () => {}
  const promise = new Promise<Response>((done) => {
    resolve = done
  })
  return { promise, resolve }
}
