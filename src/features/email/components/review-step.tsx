'use client'

import { AlertTriangle } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { DetailField, FormSection } from '@/components/admin'
import { AUDIENCE_LABELS } from '../lib/audience'
import { DAILY_EMAIL_LIMIT, MAX_CAMPAIGN_RECIPIENTS, exceedsCampaignMaximum, exceedsDailyLimit } from '../lib/selection'
import type { EmailAudience } from '../lib/types'

interface ReviewStepProps {
  templateName: string
  subject: string
  audience: EmailAudience
  organisationName: string
  recipientCount: number
  error: string | null
}

export function ReviewStep({ templateName, subject, audience, organisationName, recipientCount, error }: ReviewStepProps) {
  return (
    <div className="space-y-4">
      <FormSection title="Ready to send?" description="Check these details. Emails go out as soon as you confirm.">
        <div className="grid gap-3 sm:grid-cols-2">
          <DetailField label="Template" value={templateName} />
          <DetailField label="Subject" value={subject} />
          <DetailField label="Audience" value={AUDIENCE_LABELS[audience]} />
          <DetailField label="Organisation" value={organisationName} />
          <DetailField label="Recipients" value={`${recipientCount.toLocaleString()} ${recipientCount === 1 ? 'person' : 'people'}`} />
        </div>
      </FormSection>

      <div aria-live="polite" className="space-y-3">
        {exceedsDailyLimit(recipientCount) && (
          <Alert>
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            <AlertTitle>More than {DAILY_EMAIL_LIMIT} emails</AlertTitle>
            <AlertDescription>
              The free plan sends up to {DAILY_EMAIL_LIMIT} emails a day. The rest will wait, and you can retry them tomorrow from the email&apos;s page.
            </AlertDescription>
          </Alert>
        )}
        {exceedsCampaignMaximum(recipientCount) && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            <AlertTitle>Too many recipients</AlertTitle>
            <AlertDescription className="text-danger!">One email can go to at most {MAX_CAMPAIGN_RECIPIENTS.toLocaleString()} people. Untick some people or narrow the audience.</AlertDescription>
          </Alert>
        )}
        {error && (
          <Alert variant="destructive" role="alert">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            <AlertTitle>Could not send</AlertTitle>
            <AlertDescription className="text-danger!">{error}</AlertDescription>
          </Alert>
        )}
      </div>
    </div>
  )
}
