export const TEMPLATES = [
  { __typename: 'EmailTemplateSummary', id: 'tpl1', name: 'Spring newsletter', alias: 'spring', status: 'published', updatedAt: '2026-11-01T00:00:00Z' },
  { __typename: 'EmailTemplateSummary', id: 'tpl2', name: 'No unsubscribe', alias: null, status: 'published', updatedAt: null },
]

export const TEMPLATE_DETAILS: Record<string, object> = {
  tpl1: {
    __typename: 'EmailTemplateDetail', id: 'tpl1', name: 'Spring newsletter', subject: 'Spring news',
    html: '<h1>Hello {{{RECIPIENT_NAME}}}</h1><a href="{{{UNSUBSCRIBE_LINK}}}">Unsubscribe</a>',
    variables: ['RECIPIENT_NAME', 'UNSUBSCRIBE_LINK'], hasUnsubscribeLink: true,
  },
  tpl2: {
    __typename: 'EmailTemplateDetail', id: 'tpl2', name: 'No unsubscribe', subject: null,
    html: '<p>Hi</p>', variables: ['RECIPIENT_NAME'], hasUnsubscribeLink: false,
  },
}

export const recipient = (email: string, firstName: string | null, optedOut = false) => ({
  __typename: 'EmailRecipient', email, firstName, lastName: null, tenantId: 't1', tenantName: 'Mongol Ecology Center',
  sources: ['NEWSLETTER'], optedOut,
})

export const campaign = (overrides: Record<string, unknown> = {}) => ({
  __typename: 'EmailCampaign', id: 'c1', templateId: 'tpl1', templateName: 'Spring newsletter', subject: 'Spring news',
  audience: 'NEWSLETTER', tenantId: 't1', tenantName: 'Mongol Ecology Center', status: 'SENDING',
  recipientCount: 2, sentCount: 0, failedCount: 0, skippedCount: 0, createdAt: '2026-11-30T09:00:00Z',
  completedAt: null, errorMessage: null, sentBy: { __typename: 'User', id: 'u1', firstName: 'Ada', lastName: 'Admin' },
  recipients: [], ...overrides,
})

export const row = (email: string, status: string, error: string | null = null) => ({
  __typename: 'EmailCampaignRecipientRow', email, firstName: null, status, error, sentAt: status === 'SENT' ? '2026-11-30T09:01:00Z' : null,
})
