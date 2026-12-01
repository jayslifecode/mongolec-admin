'use client'

import Link from 'next/link'
import { useQuery } from '@apollo/client/react'
import { Mail, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader, EmptyState } from '@/components/admin'
import { ListError } from '@/features/people/components/list-error'
import { CampaignsTable } from '@/features/email/components/campaigns-table'
import { GET_EMAIL_CAMPAIGNS } from '@/graphql/queries/email'
import type { EmailCampaign } from '@/features/email/lib/types'

const CAMPAIGNS_PAGE_SIZE = 100

interface GetEmailCampaignsData {
  emailCampaigns: { campaigns: EmailCampaign[]; pagination: { total: number } }
}

export default function EmailPage() {
  const { data, loading, error, refetch } = useQuery<GetEmailCampaignsData>(GET_EMAIL_CAMPAIGNS, {
    variables: { page: 1, limit: CAMPAIGNS_PAGE_SIZE },
    fetchPolicy: 'cache-and-network',
  })
  const campaigns = data?.emailCampaigns.campaigns ?? []
  const isInitialLoad = loading && !data

  const newEmailButton = (
    <Button asChild size="sm">
      <Link href="/email/new">
        <Plus className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
        New email
      </Link>
    </Button>
  )

  return (
    <div className="space-y-6">
      <PageHeader title="Email" description="Emails you have sent to your people" actions={newEmailButton} />
      <p className="text-muted-foreground text-sm">
        Free plan: up to 100 emails a day. Unsent emails can be retried the next day.
      </p>

      {error && !data ? (
        <ListError message={error.message} onRetry={() => refetch()} />
      ) : !isInitialLoad && campaigns.length === 0 ? (
        <div className="border-border bg-card rounded-xl border">
          <EmptyState
            icon={Mail}
            title="No emails sent yet"
            description="Pick a template and an audience to send your first email."
            action={newEmailButton}
          />
        </div>
      ) : (
        <CampaignsTable campaigns={campaigns} loading={isInitialLoad} />
      )}
    </div>
  )
}
