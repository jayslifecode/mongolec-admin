'use client'

import { useSearchParams } from 'next/navigation'
import { useQuery } from '@apollo/client/react'
import { Skeleton } from '@/components/ui/skeleton'
import { QueryErrorState } from '@/components/query-error-state'
import { GET_USERS } from '../lib/users-queries'
import { UsersDataTableClient } from './users-data-table-client'
import type { User, UserPagination, UserStatus } from '../types'

interface GetUsersData {
  getUsers: { users: User[]; pagination: UserPagination }
}

const DEFAULT_PAGE_SIZE = 20
const NO_USERS: User[] = []

export function UsersTableSkeleton() {
  return (
    <div className='rounded-md border' role='status' aria-label='Loading users'>
      <div className='p-4 border-b'>
        <Skeleton className='h-8 w-64' />
      </div>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className='flex items-center gap-4 px-4 py-3 border-b last:border-0'>
          <Skeleton className='h-9 w-9 rounded-full' />
          <Skeleton className='h-5 w-2/5' />
          <Skeleton className='h-5 w-16' />
          <Skeleton className='h-5 w-20' />
          <Skeleton className='h-5 w-24' />
        </div>
      ))}
    </div>
  )
}

export function UsersDataTable() {
  const searchParams = useSearchParams()
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10) || 1)
  const pageSize = Math.max(1, parseInt(searchParams.get('pageSize') ?? String(DEFAULT_PAGE_SIZE), 10) || DEFAULT_PAGE_SIZE)
  const search = searchParams.get('search') ?? ''
  const status = (searchParams.get('status') || undefined) as UserStatus | undefined

  const { data, loading, error, refetch } = useQuery<GetUsersData>(GET_USERS, {
    variables: {
      page,
      limit: pageSize,
      search: search || undefined,
      status,
      orderBy: 'createdAt',
      orderDirection: 'desc',
    },
    fetchPolicy: 'cache-and-network',
  })

  if (loading && !data) return <UsersTableSkeleton />

  // Errors show an error state instead of an empty list that looks like "no users".
  if (error && !data) {
    return (
      <QueryErrorState
        title="Couldn't load users"
        message={error.message}
        onRetry={() => void refetch()}
      />
    )
  }

  return (
    <UsersDataTableClient
      users={data?.getUsers.users ?? NO_USERS}
      totalItems={data?.getUsers.pagination.total ?? 0}
      currentPage={page}
      pageSize={pageSize}
      search={search}
    />
  )
}
