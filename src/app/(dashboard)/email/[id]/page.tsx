'use client'

import { useEffect } from 'react'
import { useParams } from 'next/navigation'
import { useMutation, useQuery } from '@apollo/client/react'
import { AlertCircle, Loader2, Mail, RotateCw } from 'lucide-react'
import { toast } from 'sonner'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { EmptyState, PageHeader, StatBar, StatusBadge, DetailField, FormSection } from '@/components/admin'
import { ListError } from '@/features/people/components/list-error'
import { CampaignRecipients } from '@/features/email/components/campaign-recipients'
import { AUDIENCE_LABELS } from '@/features/email/lib/audience'
import {
  CAMPAIGN_POLL_INTERVAL_MS, CAMPAIGN_STATUS_BADGE, canRetry, pendingCount, shouldPoll,
} from '@/features/email/lib/campaign'
import { formatDateTime, personName } from '@/features/email/lib/format'
import type { EmailCampaign } from '@/features/email/lib/types'
import { RETRY_EMAIL_CAMPAIGN } from '@/graphql/mutations/email'
import { GET_EMAIL_CAMPAIGN } from '@/graphql/queries/email'

export default function EmailCampaignPage() {
  const { id } = useParams<{ id: string }>()
  const { data, loading, error, refetch, startPolling, stopPolling } = useQuery<{ emailCampaign: EmailCampaign | null }>(
    GET_EMAIL_CAMPAIGN,
    { variables: { id }, skip: !id, fetchPolicy: 'cache-and-network' }
  )
  const campaign = data?.emailCampaign ?? null

  const isSending = shouldPoll(campaign?.status)
  useEffect(() => {
    if (isSending) startPolling(CAMPAIGN_POLL_INTERVAL_MS)
    else stopPolling()
    return () => stopPolling()
  }, [isSending, startPolling, stopPolling])

  const [retry, { loading: isRetrying }] = useMutation(RETRY_EMAIL_CAMPAIGN, {
    onCompleted: () => {
      toast.success('Retrying the unsent emails')
      refetch()
    },
    onError: (err) => toast.error(err.message),
  })

  if (loading && !data) return <EmptyState icon={Mail} title="Loading email…" className="py-20" />
  if (error && !data) {
    return (
      <div className="space-y-6">
        <PageHeader title="Email" backHref="/email" />
        <ListError message={error.message} onRetry={() => refetch()} />
      </div>
    )
  }
  if (!campaign) {
    return (
      <div className="space-y-6">
        <PageHeader title="Email" backHref="/email" />
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" aria-hidden="true" />
          <AlertDescription className="text-danger!">This email was not found.</AlertDescription>
        </Alert>
      </div>
    )
  }

  const badge = CAMPAIGN_STATUS_BADGE[campaign.status]
  const stats = [
    { label: 'Recipients', value: campaign.recipientCount },
    { label: 'Sent', value: campaign.sentCount, accent: 'green' as const },
    { label: 'Failed', value: campaign.failedCount, accent: campaign.failedCount > 0 ? ('red' as const) : undefined },
    { label: 'Skipped', value: campaign.skippedCount },
    { label: 'Waiting', value: pendingCount(campaign), accent: pendingCount(campaign) > 0 ? ('amber' as const) : undefined },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title={campaign.subject}
        description={`Template: ${campaign.templateName}`}
        backHref="/email"
        badge={<StatusBadge tone={badge.tone}>{badge.label}</StatusBadge>}
        actions={
          canRetry(campaign) && (
            <Button type="button" size="sm" disabled={isRetrying} onClick={() => retry({ variables: { id: campaign.id } })}>
              <RotateCw className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
              {isRetrying ? 'Retrying…' : 'Retry unsent'}
            </Button>
          )
        }
      />

      <div role="status" aria-live="polite">
        {isSending && (
          <p className="text-muted-foreground flex items-center gap-2 text-sm">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Sending… this page updates by itself.
          </p>
        )}
      </div>

      {campaign.errorMessage && (
        <Alert variant="destructive" role="alert">
          <AlertCircle className="h-4 w-4" aria-hidden="true" />
          <AlertDescription className="text-danger!">{campaign.errorMessage}</AlertDescription>
        </Alert>
      )}

      <StatBar stats={stats} />

      <FormSection title="Details">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <DetailField label="Audience" value={AUDIENCE_LABELS[campaign.audience]} />
          <DetailField label="Organisation" value={campaign.tenantName ?? 'All organisations'} />
          <DetailField label="Sent by" value={personName(campaign.sentBy)} />
          <DetailField label="Started" value={formatDateTime(campaign.createdAt)} />
        </div>
      </FormSection>

      <section aria-labelledby="recipients-heading" className="space-y-3">
        <h2 id="recipients-heading" className="text-lg font-semibold">Recipients</h2>
        <CampaignRecipients rows={campaign.recipients ?? []} />
      </section>
    </div>
  )
}
