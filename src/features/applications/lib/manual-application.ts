import { isEmailAddress } from '@/features/application-emails/lib/recipients'

/**
 * Adding an application by hand (feedback 2026-12-17): former riders who join without the form.
 * Name, email and rally are needed; phone and country are optional.
 */

export interface ManualApplicationForm {
  rallyId: string
  firstName: string
  lastName: string
  email: string
  phone: string
  country: string
  approve: boolean
}

export interface ManualApplicationInput {
  rallyId: string
  firstName: string
  lastName: string
  email: string
  phone: string | null
  country: string | null
  approve: boolean
}

export interface RallyChoice {
  id: string
  label: string
}

interface RallyLike {
  id: string
  title: string | { en?: string; mn?: string } | null
  startDate?: string | null
}

const orNull = (value: string): string | null => value.trim() || null

/** Every missing or wrong answer, in form order; empty when it can be sent. */
export function manualApplicationProblems(form: ManualApplicationForm): string[] {
  const email = form.email.trim()
  return [
    form.rallyId ? null : 'Choose a rally.',
    form.firstName.trim() ? null : 'Add the first name.',
    form.lastName.trim() ? null : 'Add the last name.',
    !email ? 'Add the email address.' : isEmailAddress(email) ? null : `Not an email address: ${email}`,
  ].filter((problem): problem is string => problem !== null)
}

export function toManualApplicationInput(form: ManualApplicationForm): ManualApplicationInput {
  return {
    rallyId: form.rallyId,
    firstName: form.firstName.trim(),
    lastName: form.lastName.trim(),
    email: form.email.trim().toLowerCase(),
    phone: orNull(form.phone),
    country: orNull(form.country),
    approve: form.approve,
  }
}

const titleOf = (title: RallyLike['title']): string =>
  !title ? '' : typeof title === 'string' ? title : title.en || title.mn || ''

const startTime = (rally: RallyLike): number =>
  rally.startDate ? new Date(rally.startDate).getTime() : Number.POSITIVE_INFINITY

/** Rally dates are UTC calendar days, so "today" starts at UTC midnight. */
const startOfUtcDay = (date: Date): number => Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())

/** Rallies that have not started yet, or start today (or have no date), soonest first. */
export function rallyChoices(rallies: readonly RallyLike[], now: Date = new Date()): RallyChoice[] {
  const today = startOfUtcDay(now)
  return rallies
    .filter((rally) => startTime(rally) >= today)
    .sort((a, b) => startTime(a) - startTime(b))
    .map((rally) => ({ id: rally.id, label: titleOf(rally.title) || rally.id }))
}

/** The backend records `source: "Added by <admin>"` on applications added by hand. */
const HAND_ENTERED = /^Added by .+/

/** A note for the application page when the rider never filled in the form; null otherwise. */
export function handEnteredNote(source: string | null | undefined): string | null {
  if (!source || !HAND_ENTERED.test(source)) return null
  return `${source}. The rider did not fill in the application form, so most answers below are empty.`
}
