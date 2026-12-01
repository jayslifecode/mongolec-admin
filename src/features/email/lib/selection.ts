import type { EmailRecipient } from './types'

/** The free plan allows this many emails a day. */
export const DAILY_EMAIL_LIMIT = 100
/** The API accepts between 1 and this many addresses per campaign. */
export const MAX_CAMPAIGN_RECIPIENTS = 2000

/** Emails are compared in lower case; the API de-duplicates the same way. */
export const keyOf = (email: string): string => email.trim().toLowerCase()

export const isSelectable = (recipient: EmailRecipient): boolean => !recipient.optedOut

/** Everyone who can receive the email starts ticked; opted-out people never are. */
export function defaultSelection(recipients: readonly EmailRecipient[]): ReadonlySet<string> {
  return new Set(recipients.filter(isSelectable).map((r) => keyOf(r.email)))
}

export type SelectionAction =
  | { type: 'reset'; recipients: readonly EmailRecipient[] }
  | { type: 'toggle'; email: string }
  | { type: 'selectAll'; recipients: readonly EmailRecipient[] }
  | { type: 'selectNone'; recipients: readonly EmailRecipient[] }

/**
 * Selection of recipients as a set of lower-case emails. `selectAll` / `selectNone` apply to the
 * recipients passed in (the ones currently shown) and leave everyone else as they were.
 * Never mutates: each call returns a new set.
 */
export function selectionReducer(state: ReadonlySet<string>, action: SelectionAction): ReadonlySet<string> {
  switch (action.type) {
    case 'reset':
      return defaultSelection(action.recipients)
    case 'toggle': {
      const key = keyOf(action.email)
      const next = new Set(state)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    }
    case 'selectAll': {
      const next = new Set(state)
      action.recipients.filter(isSelectable).forEach((r) => next.add(keyOf(r.email)))
      return next
    }
    case 'selectNone': {
      const next = new Set(state)
      action.recipients.forEach((r) => next.delete(keyOf(r.email)))
      return next
    }
  }
}

/** The addresses to send to: selected, not opted out, each once, in list order. */
export function selectedEmails(recipients: readonly EmailRecipient[], selection: ReadonlySet<string>): string[] {
  const seen = new Set<string>()
  const emails: string[] = []
  for (const recipient of recipients) {
    const key = keyOf(recipient.email)
    if (!isSelectable(recipient) || !selection.has(key) || seen.has(key)) continue
    seen.add(key)
    emails.push(recipient.email)
  }
  return emails
}

/** True when sending would pass the free daily limit (the rest stay unsent until tomorrow). */
export const exceedsDailyLimit = (count: number): boolean => count > DAILY_EMAIL_LIMIT

export const exceedsCampaignMaximum = (count: number): boolean => count > MAX_CAMPAIGN_RECIPIENTS
