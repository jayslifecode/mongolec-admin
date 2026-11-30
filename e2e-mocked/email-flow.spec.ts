import { test, expect } from '@playwright/test'
import { mockGraphql } from './mock-graphql'
import { TEMPLATES, TEMPLATE_DETAILS, campaign, recipient, row } from './fixtures'

const templateResolvers = {
  GetEmailTemplates: () => ({ emailTemplates: TEMPLATES }),
  GetEmailTemplate: (v: any) => ({ emailTemplate: TEMPLATE_DETAILS[v.id] }),
}

test('pick a template and audience, untick one person, send, and watch it finish', async ({ page }) => {
  const mock = await mockGraphql(page, {
    ...templateResolvers,
    GetEmailRecipients: () => ({
      emailRecipients: {
        recipients: [recipient('amy@example.org', 'Amy'), recipient('ben@example.org', 'Ben'), recipient('cai@example.org', 'Cai'), recipient('out@example.org', null, true)],
        total: 4, optedOutCount: 1,
      },
    }),
    SendEmailCampaign: () => ({ sendEmailCampaign: campaign({ recipientCount: 2 }) }),
    GetEmailCampaign: (_v, call) => ({
      emailCampaign: call < 2
        ? campaign({ recipients: [row('amy@example.org', 'PENDING'), row('cai@example.org', 'PENDING')] })
        : campaign({ status: 'SENT', sentCount: 2, recipients: [row('amy@example.org', 'SENT'), row('cai@example.org', 'SENT')] }),
    }),
  })

  await page.goto('/email/new')
  await page.getByRole('radio', { name: /Spring newsletter/ }).click()
  await expect(page.getByLabel('Subject')).toHaveValue('Spring news')
  await expect(page.locator('iframe[title^="Preview"]')).toHaveAttribute('sandbox', '')
  await page.getByRole('button', { name: 'Next' }).click()

  await expect(page.getByText('3 of 3 selected')).toBeVisible()
  await expect(page.getByText('Unsubscribed', { exact: true })).toBeVisible()
  await expect(page.getByLabel('Send to out@example.org')).toBeDisabled()
  await page.getByLabel('Send to ben@example.org').click()
  await expect(page.getByText('2 of 3 selected')).toBeVisible()
  await page.getByRole('button', { name: 'Next' }).click()

  await expect(page.getByText('2 people')).toBeVisible()
  await expect(page.getByText(/More than 100 emails/)).toHaveCount(0)
  await page.getByRole('button', { name: 'Send email' }).click()
  await page.getByRole('button', { name: 'Yes, send' }).click()

  await expect(page).toHaveURL(/\/email\/c1$/)
  await expect(page.getByText('Sending…').first()).toBeVisible()
  await expect(page.getByText('Sent', { exact: true }).first()).toBeVisible({ timeout: 15_000 })
  await expect(page.getByRole('button', { name: 'Retry unsent' })).toHaveCount(0)

  const input = mock.calls.SendEmailCampaign[0].input
  expect(input).toEqual({ templateId: 'tpl1', subject: 'Spring news', filter: { audience: 'NEWSLETTER' }, emails: ['amy@example.org', 'cai@example.org'] })
})

test('a template without an unsubscribe link cannot be used', async ({ page }) => {
  await mockGraphql(page, templateResolvers)
  await page.goto('/email/new')
  await page.getByRole('radio', { name: /No unsubscribe/ }).click()
  await expect(page.getByText('This template has no unsubscribe link')).toBeVisible()
  await expect(page.getByText('{{{UNSUBSCRIBE_LINK}}}').first()).toBeVisible()
  await expect(page.getByRole('button', { name: 'Next' })).toBeDisabled()
})

test('more than 100 recipients shows the daily limit warning', async ({ page }) => {
  const many = Array.from({ length: 101 }, (_, i) => recipient(`p${i}@example.org`, `P${i}`))
  await mockGraphql(page, {
    ...templateResolvers,
    GetEmailRecipients: () => ({ emailRecipients: { recipients: many, total: 101, optedOutCount: 0 } }),
  })
  await page.goto('/email/new')
  await page.getByRole('radio', { name: /Spring newsletter/ }).click()
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.getByText('101 of 101 selected')).toBeVisible()
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.getByText('More than 100 emails')).toBeVisible()
})

test('a send error is shown on the review step', async ({ page }) => {
  await mockGraphql(page, {
    ...templateResolvers,
    GetEmailRecipients: () => ({ emailRecipients: { recipients: [recipient('amy@example.org', 'Amy')], total: 1, optedOutCount: 0 } }),
    SendEmailCampaign: () => ({ __error: 'Template is not published' }),
  })
  await page.goto('/email/new')
  await page.getByRole('radio', { name: /Spring newsletter/ }).click()
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: 'Send email' }).click()
  await page.getByRole('button', { name: 'Yes, send' }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'Template is not published' })).toBeVisible()
  await expect(page).toHaveURL(/\/email\/new$/)
})

test('only a super admin sees the organisation choice', async ({ page }) => {
  const resolvers = {
    ...templateResolvers,
    GetEmailRecipients: () => ({ emailRecipients: { recipients: [recipient('amy@example.org', 'Amy')], total: 1, optedOutCount: 0 } }),
    GetTenants: () => ({ tenants: [{ __typename: 'Tenant', id: 't1', name: 'Mongol Ecology Center', slug: 'mec', domain: null, isActive: true, status: 'ACTIVE', plan: 'FREE', createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' }] }),
  }
  const mock = await mockGraphql(page, resolvers, ['super_admin'])
  await page.goto('/email/new')
  await page.getByRole('radio', { name: /Spring newsletter/ }).click()
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByLabel('Organisation').click()
  await page.getByRole('option', { name: 'All organisations' }).click()
  await expect.poll(() => mock.calls.GetEmailRecipients.at(-1)?.filter).toEqual({ audience: 'NEWSLETTER', allTenants: true })
})

test('retry unsent emails on a partly sent campaign', async ({ page }) => {
  const mock = await mockGraphql(page, {
    GetEmailCampaign: (_v, call) => ({
      emailCampaign: call < 2
        ? campaign({ status: 'PARTIAL', recipientCount: 3, sentCount: 1, failedCount: 1, recipients: [row('a@example.org', 'SENT'), row('b@example.org', 'FAILED', 'Daily quota'), row('c@example.org', 'PENDING')] })
        : campaign({ status: 'SENT', recipientCount: 3, sentCount: 3, recipients: [row('a@example.org', 'SENT'), row('b@example.org', 'SENT'), row('c@example.org', 'SENT')] }),
    }),
    RetryEmailCampaign: () => ({ retryEmailCampaign: campaign({ status: 'SENDING', recipientCount: 3, sentCount: 1 }) }),
  })
  await page.goto('/email/c1')
  await expect(page.getByText('Daily quota')).toBeVisible()
  await page.getByRole('button', { name: 'Retry unsent' }).click()
  await expect.poll(() => mock.calls.RetryEmailCampaign?.length).toBe(1)
  expect(mock.calls.RetryEmailCampaign[0]).toEqual({ id: 'c1' })
  await expect(page.getByRole('button', { name: 'Retry unsent' })).toHaveCount(0, { timeout: 15_000 })
})

test('history shows past emails, and an empty state with a way to start', async ({ page }) => {
  await mockGraphql(page, {
    GetEmailCampaigns: () => ({
      emailCampaigns: { campaigns: [campaign({ status: 'SENT', sentCount: 2 })], pagination: { __typename: 'PaginationInfo', total: 1, totalPages: 1, currentPage: 1, perPage: 100, hasNextPage: false, hasPreviousPage: false } },
    }),
  })
  await page.goto('/email')
  await expect(page.getByText('Free plan: up to 100 emails a day. Unsent emails can be retried the next day.')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Spring news' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'New email' })).toBeVisible()
})

test('reply to a contact message', async ({ page }) => {
  const message = (replies: unknown[], status: string) => ({
    __typename: 'ContactMessage', id: 'm1', tenantId: 't1', name: 'Sam', email: 'sam@example.org', subject: 'Hello there',
    message: 'Can I volunteer?', status, createdAt: '2026-11-29T09:00:00Z', updatedAt: '2026-11-29T09:00:00Z', replies,
  })
  const sent = { __typename: 'ContactMessageReply', id: 'r1', subject: 'Re: Hello there', body: 'Yes please!', createdAt: '2026-11-30T09:00:00Z', sentBy: { __typename: 'User', id: 'u1', firstName: 'Ada', lastName: 'Admin' } }
  const mock = await mockGraphql(page, {
    GetContactMessage: () => ({ getContactMessage: message([], 'NEW') }),
    ReplyToContactMessage: () => ({ replyToContactMessage: { ...message([sent], 'REPLIED') } }),
  })
  await page.goto('/contact/m1')
  await expect(page.getByLabel(/Subject/)).toHaveValue('Re: Hello there')
  await page.getByRole('button', { name: 'Send reply' }).click()
  await expect(page.getByText('Write a reply')).toBeVisible()
  await page.getByLabel(/^Message/).fill('Yes please!')
  await page.getByRole('button', { name: 'Send reply' }).click()
  await expect(page.locator('li', { hasText: 'Yes please!' })).toBeVisible()
  expect(mock.calls.ReplyToContactMessage[0]).toEqual({ id: 'm1', subject: 'Re: Hello there', body: 'Yes please!' })
  await expect(page.getByText('Replied', { exact: true }).first()).toBeVisible()
})
