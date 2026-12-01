import type { EmailAudience, EmailAudienceFilter } from './types'

export const AUDIENCE_OPTIONS: readonly { value: EmailAudience; label: string; hint: string }[] = [
  { value: 'NEWSLETTER', label: 'Newsletter', hint: 'People subscribed to the newsletter' },
  { value: 'APPLICANTS', label: 'Applicants', hint: 'People who applied to a rally' },
  { value: 'CUSTOMERS', label: 'Customers', hint: 'People who ordered merchandise' },
  { value: 'CONTACTS', label: 'Contacts', hint: 'People who used the contact form' },
  { value: 'EVERYONE', label: 'Everyone', hint: 'All of the above, each person once' },
]

export const AUDIENCE_LABELS: Record<EmailAudience, string> = {
  NEWSLETTER: 'Newsletter',
  APPLICANTS: 'Applicants',
  CUSTOMERS: 'Customers',
  CONTACTS: 'Contacts',
  EVERYONE: 'Everyone',
}

/** The organisation choice: the viewer's own, every organisation, or one picked by id. */
export type OrganisationChoice = 'own' | 'all' | (string & {})

export interface AudienceSelection {
  audience: EmailAudience
  organisation: OrganisationChoice
  isSuperAdmin: boolean
  rallyId?: string
  applicationStatus?: string
  search?: string
}

/**
 * Turns the audience step into the API filter. Only a super admin may send an organisation
 * choice (the API rejects it from anyone else); rally and status only apply to applicants.
 */
export function buildAudienceFilter(selection: AudienceSelection): EmailAudienceFilter {
  const { audience, organisation, isSuperAdmin, rallyId, applicationStatus, search } = selection
  const trimmedSearch = search?.trim()
  return {
    audience,
    ...(isSuperAdmin && organisation === 'all' && { allTenants: true }),
    ...(isSuperAdmin && organisation !== 'all' && organisation !== 'own' && { tenantId: organisation }),
    ...(audience === 'APPLICANTS' && rallyId && { rallyId }),
    ...(audience === 'APPLICANTS' && applicationStatus && { applicationStatus }),
    ...(trimmedSearch && { search: trimmedSearch }),
  }
}

/** Case-insensitive match on email or name, used to narrow the recipients already loaded. */
export function matchesSearch(
  person: { email: string; firstName: string | null; lastName: string | null },
  search: string
): boolean {
  const needle = search.trim().toLowerCase()
  if (!needle) return true
  const haystack = [person.email, person.firstName, person.lastName].filter(Boolean).join(' ').toLowerCase()
  return haystack.includes(needle)
}
