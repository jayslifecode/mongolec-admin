import type { StatusTone } from '@/lib/ui/status-tones'
import type { EmailCampaign, EmailCampaignStatus, EmailRecipientStatus } from './types'

export const CAMPAIGN_POLL_INTERVAL_MS = 3000

export const CAMPAIGN_STATUS_BADGE: Record<EmailCampaignStatus, { label: string; tone: StatusTone }> = {
  SENDING: { label: 'Sending', tone: 'primary' },
  SENT: { label: 'Sent', tone: 'success' },
  PARTIAL: { label: 'Partly sent', tone: 'warning' },
  FAILED: { label: 'Failed', tone: 'danger' },
}

export const RECIPIENT_STATUS_BADGE: Record<EmailRecipientStatus, { label: string; tone: StatusTone }> = {
  PENDING: { label: 'Waiting', tone: 'neutral' },
  SENT: { label: 'Sent', tone: 'success' },
  FAILED: { label: 'Failed', tone: 'danger' },
  SKIPPED: { label: 'Skipped', tone: 'neutral' },
}

type Counts = Pick<EmailCampaign, 'recipientCount' | 'sentCount' | 'failedCount' | 'skippedCount'>

/** Recipients not yet sent, failed or skipped (e.g. left over when the daily limit was hit). */
export const pendingCount = (c: Counts): number =>
  Math.max(0, c.recipientCount - c.sentCount - c.failedCount - c.skippedCount)

/** Retry re-sends waiting and failed emails; offered only once the run has stopped. */
export function canRetry(campaign: Counts & Pick<EmailCampaign, 'status'>): boolean {
  return campaign.status !== 'SENDING' && (campaign.failedCount > 0 || pendingCount(campaign) > 0)
}

export const shouldPoll = (status: EmailCampaignStatus | undefined): boolean => status === 'SENDING'
