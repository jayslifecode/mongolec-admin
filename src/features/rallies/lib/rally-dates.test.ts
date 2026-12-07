import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { formatRallyDate } from './rally-dates'

describe('formatRallyDate (feedback 2026-12-07: US admins saw every rally a day early)', () => {
  let savedTz: string | undefined

  beforeEach(() => {
    savedTz = process.env.TZ
    process.env.TZ = 'America/New_York'
  })

  afterEach(() => {
    if (savedTz === undefined) delete process.env.TZ
    else process.env.TZ = savedTz
  })

  it('shows the stored calendar day in any time zone', () => {
    expect(formatRallyDate('2027-08-16T00:00:00.000Z')).toBe('Aug 16, 2027')
    expect(formatRallyDate('2027-01-01T00:00:00.000Z')).toBe('Jan 1, 2027')
  })

  it('is empty for a missing or broken date', () => {
    expect(formatRallyDate(null)).toBe('')
    expect(formatRallyDate('soon')).toBe('')
  })
})
