'use client'

import { useQuery } from '@apollo/client/react'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHeader } from '@/components/admin'
import { QueryError } from '@/features/rallies/components/query-error'
import { ApplicationEmailsEditor } from '@/features/application-emails/components/application-emails-editor'
import type { ApplicationEmailSettingsResult } from '@/features/application-emails/lib/types'
import { GET_APPLICATION_EMAIL_SETTINGS } from '@/graphql/queries/application-emails'

interface SettingsData {
  getApplicationEmailSettings: ApplicationEmailSettingsResult
}

export default function ApplicationEmailsPage() {
  const { data, loading, error, refetch } = useQuery<SettingsData>(GET_APPLICATION_EMAIL_SETTINGS, {
    fetchPolicy: 'network-only',
  })

  if (loading && !data) {
    return (
      <div className="space-y-6" role="status" aria-label="Loading the application emails">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-40" />
        <Skeleton className="h-64" />
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="space-y-6">
        <PageHeader title="Application emails" />
        <QueryError
          title="Could not load the application emails"
          message={error?.message ?? 'No data returned'}
          onRetry={() => refetch()}
        />
      </div>
    )
  }

  return <ApplicationEmailsEditor initial={data.getApplicationEmailSettings} />
}
