/**
 * Rally dates are calendar days stored as UTC midnight ("2027-08-16T00:00:00Z"); reading them in
 * the browser's zone showed US admins every rally one day early (feedback 2026-12-07).
 */
const RALLY_DATE_FORMAT: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }

/** "Aug 16, 2027"; '' when the date is missing or unreadable. */
export function formatRallyDate(value: string | null | undefined): string {
  if (!value) return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('en-US', RALLY_DATE_FORMAT)
}
