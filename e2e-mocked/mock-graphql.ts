import type { Page, Route } from '@playwright/test'

export type Resolver = (variables: Record<string, any>, call: number) => unknown

export interface Mock {
  /** Every request seen, by operation name. */
  calls: Record<string, Record<string, any>[]>
}

const ME = (roles: string[]) => ({
  __typename: 'User', id: 'u1', email: 'admin@example.org', firstName: 'Ada', lastName: 'Admin',
  isActive: true, createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z',
  tenant: { __typename: 'Tenant', id: 't1', slug: 'mec', name: 'Mongol Ecology Center' },
  roles: roles.map((r, i) => ({ __typename: 'UserRole', id: `r${i}`, role: { __typename: 'Role', id: `role${i}`, name: r } })),
})

/**
 * Answers every GraphQL request from `resolvers` (keyed by operation name). A resolver returns
 * the `data` object, or `{ __error: 'message' }` to answer with a GraphQL error.
 */
export async function mockGraphql(page: Page, resolvers: Record<string, Resolver>, roles: string[] = ['admin']): Promise<Mock> {
  const mock: Mock = { calls: {} }
  const counts: Record<string, number> = {}

  await page.route('**/graphql', async (route: Route) => {
    const request = route.request()
    const cors = {
      'access-control-allow-origin': request.headers()['origin'] ?? '*',
      'access-control-allow-credentials': 'true',
      'access-control-allow-headers': '*',
      'access-control-allow-methods': 'POST, OPTIONS',
    }
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors })

    const body = request.postDataJSON() as { operationName: string; variables?: Record<string, any> }
    const name = body.operationName
    const variables = body.variables ?? {}
    ;(mock.calls[name] ??= []).push(variables)
    counts[name] = (counts[name] ?? 0) + 1

    const resolver = (name === 'GetMe' ? () => ({ me: ME(roles) }) : resolvers[name]) as Resolver | undefined
    const result = resolver ? (resolver(variables, counts[name]) as any) : null
    const payload =
      result && result.__error
        ? { data: null, errors: [{ message: result.__error }] }
        : resolver
          ? { data: result }
          : { data: null, errors: [{ message: `No mock for ${name}` }] }
    return route.fulfill({ status: 200, headers: { ...cors, 'content-type': 'application/json' }, body: JSON.stringify(payload) })
  })
  return mock
}
