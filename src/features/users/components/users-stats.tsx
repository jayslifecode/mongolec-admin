'use client'

import { useQuery } from '@apollo/client/react'
import { GET_USER_APPROVAL_STATS } from '../lib/users-queries'
import { StatBar } from '@/components/admin'
import { QueryErrorState } from '@/components/query-error-state'

interface UserApprovalStatsData {
  getUserApprovalStats: {
    totalUsers: number
    activeUsers: number
    pendingUsers: number
    rejectedUsers: number
    inactiveUsers: number
  }
}

const STAT_LABELS = ['Total Users', 'Active', 'Pending', 'Inactive'] as const

export function UsersStats() {
  const { data, loading, error, refetch } = useQuery<UserApprovalStatsData>(GET_USER_APPROVAL_STATS, {
    fetchPolicy: 'cache-and-network',
  })

  if (error && !data) {
    return (
      <QueryErrorState
        title="Couldn't load user totals"
        message={error.message}
        onRetry={() => void refetch()}
      />
    )
  }

  const s = data?.getUserApprovalStats
  const values = [s?.totalUsers ?? 0, s?.activeUsers ?? 0, s?.pendingUsers ?? 0, s?.inactiveUsers ?? 0]
  return (
    <StatBar
      loading={loading && !s}
      stats={STAT_LABELS.map((label, i) => ({ label, value: values[i] }))}
    />
  )
}
