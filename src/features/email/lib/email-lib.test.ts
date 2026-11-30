import { describe, expect, it } from 'vitest'
import { buildAudienceFilter, matchesSearch } from './audience'
import { canRetry, pendingCount, shouldPoll } from './campaign'
import {
  DAILY_EMAIL_LIMIT,
  defaultSelection,
  exceedsCampaignMaximum,
  exceedsDailyLimit,
  selectedEmails,
  selectionReducer,
} from './selection'
import { effectiveSubject, templateHasUnsubscribeLink } from './template-check'
import type { EmailRecipient } from './types'

const person = (email: string, optedOut = false): EmailRecipient => ({
  email, firstName: null, lastName: null, tenantId: 't1', tenantName: 'Org', sources: ['NEWSLETTER'], optedOut,
})
const people = [person('a@x.org'), person('B@x.org'), person('c@x.org', true)]

describe('recipient selection', () => {
  it('ticks everyone eligible by default and never opted-out people', () => {
    expect([...defaultSelection(people)].sort()).toEqual(['a@x.org', 'b@x.org'])
  })

  it('toggles one person without mutating the old selection', () => {
    const start = defaultSelection(people)
    const next = selectionReducer(start, { type: 'toggle', email: 'A@x.org' })
    expect(next.has('a@x.org')).toBe(false)
    expect(start.has('a@x.org')).toBe(true)
    expect(selectionReducer(next, { type: 'toggle', email: 'a@x.org' }).has('a@x.org')).toBe(true)
  })

  it('select all skips opted-out people; select none clears the shown ones only', () => {
    const all = selectionReducer(new Set(), { type: 'selectAll', recipients: people })
    expect([...all].sort()).toEqual(['a@x.org', 'b@x.org'])
    const some = selectionReducer(all, { type: 'selectNone', recipients: [people[0]] })
    expect([...some]).toEqual(['b@x.org'])
  })

  it('lists the emails to send: selected, eligible, once each', () => {
    const sel = new Set(['a@x.org', 'c@x.org'])
    expect(selectedEmails([...people, person('A@x.org')], sel)).toEqual(['a@x.org'])
  })

  it('reset re-ticks everyone eligible', () => {
    expect(selectionReducer(new Set(), { type: 'reset', recipients: people }).size).toBe(2)
  })
})

describe('limits', () => {
  it('warns above the daily limit only', () => {
    expect(exceedsDailyLimit(DAILY_EMAIL_LIMIT)).toBe(false)
    expect(exceedsDailyLimit(DAILY_EMAIL_LIMIT + 1)).toBe(true)
    expect(exceedsCampaignMaximum(2000)).toBe(false)
    expect(exceedsCampaignMaximum(2001)).toBe(true)
  })
})

describe('template check', () => {
  it('accepts the API flag or the variable in the html', () => {
    expect(templateHasUnsubscribeLink({ hasUnsubscribeLink: true, html: '' })).toBe(true)
    expect(templateHasUnsubscribeLink({ hasUnsubscribeLink: false, html: '<a href="{{{UNSUBSCRIBE_LINK}}}">' })).toBe(true)
    expect(templateHasUnsubscribeLink({ hasUnsubscribeLink: false, html: '<p>hi</p>' })).toBe(false)
  })

  it('uses the typed subject, else the template subject', () => {
    expect(effectiveSubject(' Hello ', { subject: 'T' })).toBe('Hello')
    expect(effectiveSubject('  ', { subject: 'T' })).toBe('T')
    expect(effectiveSubject('', { subject: null })).toBe('')
  })
})

describe('buildAudienceFilter', () => {
  const base = { audience: 'NEWSLETTER' as const, organisation: 'own', isSuperAdmin: false }

  it('never sends organisation fields for a non-super admin', () => {
    expect(buildAudienceFilter({ ...base, organisation: 'all' })).toEqual({ audience: 'NEWSLETTER' })
    expect(buildAudienceFilter({ ...base, organisation: 'org-9' })).toEqual({ audience: 'NEWSLETTER' })
  })

  it('maps a super admin choice to allTenants or tenantId', () => {
    expect(buildAudienceFilter({ ...base, isSuperAdmin: true, organisation: 'all' })).toEqual({ audience: 'NEWSLETTER', allTenants: true })
    expect(buildAudienceFilter({ ...base, isSuperAdmin: true, organisation: 'org-9' })).toEqual({ audience: 'NEWSLETTER', tenantId: 'org-9' })
    expect(buildAudienceFilter({ ...base, isSuperAdmin: true })).toEqual({ audience: 'NEWSLETTER' })
  })

  it('sends rally and status only for applicants, and trims search', () => {
    const extra = { rallyId: 'r1', applicationStatus: 'APPROVED', search: ' bo ' }
    expect(buildAudienceFilter({ ...base, ...extra })).toEqual({ audience: 'NEWSLETTER', search: 'bo' })
    expect(buildAudienceFilter({ ...base, ...extra, audience: 'APPLICANTS' })).toEqual({
      audience: 'APPLICANTS', rallyId: 'r1', applicationStatus: 'APPROVED', search: 'bo',
    })
  })

  it('matches search on email or name', () => {
    expect(matchesSearch({ email: 'a@x.org', firstName: 'Bolor', lastName: null }, 'BOL')).toBe(true)
    expect(matchesSearch({ email: 'a@x.org', firstName: 'Bolor', lastName: null }, 'zz')).toBe(false)
  })
})

describe('campaign helpers', () => {
  const counts = { recipientCount: 10, sentCount: 6, failedCount: 1, skippedCount: 1 }
  it('counts waiting recipients and offers retry only when stopped with unsent emails', () => {
    expect(pendingCount(counts)).toBe(2)
    expect(canRetry({ ...counts, status: 'PARTIAL' })).toBe(true)
    expect(canRetry({ ...counts, status: 'SENDING' })).toBe(false)
    expect(canRetry({ recipientCount: 5, sentCount: 4, failedCount: 0, skippedCount: 1, status: 'SENT' })).toBe(false)
  })
  it('polls only while sending', () => {
    expect(shouldPoll('SENDING')).toBe(true)
    expect(shouldPoll('SENT')).toBe(false)
  })
})
