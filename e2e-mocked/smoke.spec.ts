import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { mockGraphql } from './mock-graphql'
import { TEMPLATES, TEMPLATE_DETAILS, campaign, recipient, row } from './fixtures'

type AxePage = ConstructorParameters<typeof AxeBuilder>[0]['page']

/** The new email pages in light, dark and phone width: no sideways scroll, no serious accessibility problems. */
async function check(page: Page, name: string) {
  await page.screenshot({ path: `/private/tmp/claude-501/-Users-munkhjavkhlan-Mongolec/bd8ebfd8-93e3-4883-ba26-14fb6503f7b9/scratchpad/shots/${name}-${test.info().project.name}.png`, fullPage: true })
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(overflow, 'no sideways scroll').toBeLessThanOrEqual(0)
  const results = await new AxeBuilder({ page: page as unknown as AxePage }).exclude('iframe').analyze()
  const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
  expect(serious.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([])
}

test('email pages look right', async ({ page }) => {
  await mockGraphql(page, {
    GetEmailTemplates: () => ({ emailTemplates: TEMPLATES }),
    GetEmailTemplate: (v: any) => ({ emailTemplate: TEMPLATE_DETAILS[v.id] }),
    GetEmailRecipients: () => ({ emailRecipients: { recipients: [recipient('amy@example.org', 'Amy'), recipient('out@example.org', null, true)], total: 2, optedOutCount: 1 } }),
    GetEmailCampaigns: () => ({ emailCampaigns: { campaigns: [campaign({ status: 'PARTIAL', sentCount: 1, failedCount: 1 })], pagination: { __typename: 'PaginationInfo', total: 1, totalPages: 1, currentPage: 1, perPage: 100, hasNextPage: false, hasPreviousPage: false } } }),
    GetEmailCampaign: () => ({ emailCampaign: campaign({ status: 'PARTIAL', recipientCount: 2, sentCount: 1, failedCount: 1, recipients: [row('a@example.org', 'SENT'), row('b@example.org', 'FAILED', 'Daily quota')] }) }),
  })

  await page.goto('/email')
  await expect(page.getByRole('link', { name: 'Spring news' })).toBeVisible()
  await check(page, 'history')

  await page.goto('/email/new')
  await page.getByRole('radio', { name: /No unsubscribe/ }).click()
  await expect(page.getByText('This template has no unsubscribe link')).toBeVisible()
  await check(page, 'template-error')
  await page.getByRole('radio', { name: /Spring newsletter/ }).click()
  await expect(page.locator('iframe[title^="Preview"]')).toBeVisible()
  await expect(page.getByLabel('Subject')).toHaveValue('Spring news')
  await check(page, 'template')
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.getByText('1 of 1 selected')).toBeVisible()
  await check(page, 'audience')

  await page.goto('/email/c1')
  await expect(page.getByText('Daily quota')).toBeVisible()
  await check(page, 'detail')
})
