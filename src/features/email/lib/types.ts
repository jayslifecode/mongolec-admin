export type EmailAudience = 'NEWSLETTER' | 'APPLICANTS' | 'CUSTOMERS' | 'CONTACTS' | 'EVERYONE'
export type EmailCampaignStatus = 'SENDING' | 'SENT' | 'PARTIAL' | 'FAILED'
export type EmailRecipientStatus = 'PENDING' | 'SENT' | 'FAILED' | 'SKIPPED'

export interface EmailTemplateSummary {
  id: string
  name: string
  alias: string | null
  status: string
  updatedAt: string | null
}

export interface EmailTemplateDetail {
  id: string
  name: string
  subject: string | null
  html: string
  variables: string[]
  hasUnsubscribeLink: boolean
}

export interface EmailAudienceFilter {
  audience: EmailAudience
  tenantId?: string
  allTenants?: boolean
  rallyId?: string
  applicationStatus?: string
  search?: string
}

export interface EmailRecipient {
  email: string
  firstName: string | null
  lastName: string | null
  tenantId: string
  tenantName: string | null
  sources: EmailAudience[]
  optedOut: boolean
}

export interface EmailCampaignRecipientRow {
  email: string
  firstName: string | null
  status: EmailRecipientStatus
  error: string | null
  sentAt: string | null
}

export interface EmailCampaign {
  id: string
  templateId: string
  templateName: string
  subject: string
  audience: EmailAudience
  tenantId: string | null
  tenantName: string | null
  status: EmailCampaignStatus
  recipientCount: number
  sentCount: number
  failedCount: number
  skippedCount: number
  createdAt: string
  completedAt: string | null
  errorMessage: string | null
  sentBy: { id: string; firstName: string; lastName: string } | null
  recipients?: EmailCampaignRecipientRow[]
}
