'use client'

import { useQuery } from '@apollo/client/react'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHeader } from '@/components/admin'
import { QueryError } from '@/features/rallies/components/query-error'
import { AcceptanceLetterEditor } from '@/features/acceptance-letter/components/acceptance-letter-editor'
import type { AcceptanceLetterTemplateResult } from '@/features/acceptance-letter/lib/types'
import { GET_ACCEPTANCE_LETTER_TEMPLATE } from '@/graphql/queries/acceptance-letter'

interface TemplateData {
  getAcceptanceLetterTemplate: AcceptanceLetterTemplateResult
}

export default function AcceptanceLetterPage() {
  const { data, loading, error, refetch } = useQuery<TemplateData>(GET_ACCEPTANCE_LETTER_TEMPLATE, {
    fetchPolicy: 'network-only',
  })

  if (loading && !data) {
    return (
      <div className="space-y-6" role="status" aria-label="Loading the acceptance letter">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-48" />
        <Skeleton className="h-48" />
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="space-y-6">
        <PageHeader title="Acceptance letter" />
        <QueryError
          title="Could not load the acceptance letter"
          message={error?.message ?? 'No data returned'}
          onRetry={() => refetch()}
        />
      </div>
    )
  }

  return <AcceptanceLetterEditor initial={data.getAcceptanceLetterTemplate} />
}
