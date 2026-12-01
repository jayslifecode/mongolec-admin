import { Suspense } from 'react'
import { UsersStats, UsersDataTable, UsersTableSkeleton } from '@/features/users'
import { PageHeader } from '@/components/admin'

export default function UsersPage() {
  return (
    <div className='space-y-6'>
      <PageHeader title='Users' description='Manage user accounts, roles, and permissions' />

      <UsersStats />

      {/* useSearchParams needs a Suspense boundary. */}
      <Suspense fallback={<UsersTableSkeleton />}>
        <UsersDataTable />
      </Suspense>
    </div>
  )
}
