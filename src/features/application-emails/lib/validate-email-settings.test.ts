import { describe, expect, it } from 'vitest'
import { validateEmailSettings } from './validate-email-settings'
import type { ApplicationEmailSettings } from './types'

const settings = (): ApplicationEmailSettings => ({
  version: 1,
  alertRecipients: [],
  applicationReceived: {
    subject: 'Your application for {rally} has been received',
    heading: 'Thanks for applying, {first_name}!',
    paragraphs: ["We've received your application for {rally}."],
    signOff: 'The team',
  },
  acceptanceInvite: {
    subject: "You're selected for {rally}",
    heading: 'Congratulations, {first_name}!',
    paragraphs: ['Please fill in your letter.'],
    buttonLabel: 'Complete your acceptance letter',
    signOff: 'The team',
  },
})

describe('validateEmailSettings', () => {
  it('accepts good settings', () => {
    expect(validateEmailSettings(settings())).toEqual([])
  })

  it('names empty fields and placeholders an email cannot fill', () => {
    const s = settings()
    s.applicationReceived.heading = ' '
    s.acceptanceInvite.paragraphs = ['Hi {last_name}', '']
    s.acceptanceInvite.buttonLabel = ''
    expect(validateEmailSettings(s)).toEqual([
      'Application received email heading is empty.',
      'Acceptance link email paragraph 1 uses {last_name}. You can use {first_name}, {rally}.',
      'Acceptance link email paragraph 2 is empty.',
      'Acceptance link email button text is empty.',
    ])
  })

  it('checks the alert addresses', () => {
    const s = settings()
    s.alertRecipients = ['team@example.com', 'nope', '']
    expect(validateEmailSettings(s)).toEqual(['"nope" is not an email address.', 'Alert address 3 is empty.'])
    s.alertRecipients = Array.from({ length: 11 }, (_, i) => `p${i}@example.com`)
    expect(validateEmailSettings(s)).toEqual(['Add at most 10 email addresses.'])
  })

  it('wants the subject on one line', () => {
    const s = settings()
    s.applicationReceived.subject = 'Two\nlines'
    expect(validateEmailSettings(s)).toEqual(['Application received email subject must be one line.'])
  })
})
