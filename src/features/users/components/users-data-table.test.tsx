// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MockedProvider } from '@apollo/client/testing/react'
import type { MockedResponse } from '@apollo/client/testing'
import { GET_USERS } from '../lib/users-queries'
import { UsersDataTable } from './users-data-table'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  usePathname: () => '/users',
  useSearchParams: () => new URLSearchParams(),
}))

const variables = {
  page: 1,
  limit: 20,
  search: undefined,
  status: undefined,
  orderBy: 'createdAt',
  orderDirection: 'desc',
}

const user = {
  __typename: 'User',
  id: 'u1',
  email: 'ana@example.com',
  firstName: 'Ana',
  lastName: 'Bat',
  isActive: true,
  emailVerified: true,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  approvedAt: '2026-01-02T00:00:00.000Z',
  approvedBy: null,
  rejectedAt: null,
  rejectedBy: null,
  rejectionReason: null,
  tenant: null,
  roles: [],
}

const pagination = {
  __typename: 'Pagination',
  page: 1, limit: 20, total: 1, totalPages: 1, currentPage: 1, perPage: 20, hasNextPage: false, hasPreviousPage: false,
}

function renderTable(mocks: MockedResponse[]) {
  return render(
    <MockedProvider mocks={mocks}>
      <UsersDataTable />
    </MockedProvider>
  )
}

afterEach(cleanup)

describe('UsersDataTable', () => {
  test('shows a skeleton, then the rows from the query', async () => {
    renderTable([
      { request: { query: GET_USERS, variables }, result: { data: { getUsers: { __typename: 'UsersResponse', users: [user], pagination } } } },
    ])

    expect(screen.getByRole('status', { name: 'Loading users' })).toBeTruthy()
    expect(await screen.findByText('ana@example.com')).toBeTruthy()
  })

  test('shows the error state when the query fails', async () => {
    renderTable([
      { request: { query: GET_USERS, variables }, error: new Error('Authentication required') },
    ])

    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain("Couldn't load users")
    expect(alert.textContent).toContain('Authentication required')
  })
})
