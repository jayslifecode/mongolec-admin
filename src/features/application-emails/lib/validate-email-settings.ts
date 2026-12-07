import { isEmailAddress } from './recipients'
import {
  EMAIL_LABELS,
  EMAIL_PLACEHOLDERS,
  MAX_RECIPIENTS,
  type ApplicationEmailSettings,
  type EditableEmailKey,
  type InviteEmailText,
} from './types'

/**
 * The same checks the backend makes, so problems show while editing. The backend still validates
 * on save; its messages match these.
 */

const LIMITS = { subject: 200, heading: 200, paragraph: 2000, paragraphs: 10, signOff: 300, buttonLabel: 60 } as const
const PLACEHOLDER = /\{([a-z_]+)\}/g

interface Field {
  label: string
  value: string
  max: number
  required: boolean
  oneLine?: boolean
}

function checkField(prefix: string, field: Field, allowed: readonly string[]): string[] {
  const value = field.value.trim()
  const errors: string[] = []
  if (field.required && !value) errors.push(`${prefix} ${field.label} is empty.`)
  if (value.length > field.max) errors.push(`${prefix} ${field.label} is longer than ${field.max} characters.`)
  if (field.oneLine && /[\r\n]/.test(value)) errors.push(`${prefix} ${field.label} must be one line.`)
  const unknown = [...new Set([...value.matchAll(PLACEHOLDER)].map((m) => m[1]).filter((name) => !allowed.includes(name)))]
  if (unknown.length > 0) {
    const list = (names: readonly string[]) => names.map((name) => `{${name}}`).join(', ')
    errors.push(`${prefix} ${field.label} uses ${list(unknown)}. You can use ${list(allowed)}.`)
  }
  return errors
}

function checkEmail(key: EditableEmailKey, text: Partial<InviteEmailText>): string[] {
  const prefix = EMAIL_LABELS[key]
  const allowed = EMAIL_PLACEHOLDERS[key].map(([name]) => name)
  const paragraphs = text.paragraphs ?? []
  const errors = [
    ...checkField(prefix, { label: 'subject', value: text.subject ?? '', max: LIMITS.subject, required: true, oneLine: true }, allowed),
    ...checkField(prefix, { label: 'heading', value: text.heading ?? '', max: LIMITS.heading, required: true }, allowed),
  ]
  if (paragraphs.length === 0) errors.push(`${prefix} needs at least one paragraph.`)
  if (paragraphs.length > LIMITS.paragraphs) errors.push(`${prefix} can have at most ${LIMITS.paragraphs} paragraphs.`)
  paragraphs.slice(0, LIMITS.paragraphs).forEach((value, i) => {
    errors.push(...checkField(prefix, { label: `paragraph ${i + 1}`, value, max: LIMITS.paragraph, required: true }, allowed))
  })
  if (key === 'acceptanceInvite') {
    errors.push(...checkField(prefix, { label: 'button text', value: text.buttonLabel ?? '', max: LIMITS.buttonLabel, required: true }, allowed))
  }
  errors.push(...checkField(prefix, { label: 'sign-off', value: text.signOff ?? '', max: LIMITS.signOff, required: false }, allowed))
  return errors
}

function checkRecipients(addresses: readonly string[]): string[] {
  if (addresses.length > MAX_RECIPIENTS) return [`Add at most ${MAX_RECIPIENTS} email addresses.`]
  return addresses.flatMap((raw, i) => {
    const address = raw.trim()
    if (!address) return [`Alert address ${i + 1} is empty.`]
    return isEmailAddress(address) ? [] : [`"${address}" is not an email address.`]
  })
}

/** Problems that stop the settings from being saved, in the order they appear on the page. */
export function validateEmailSettings(settings: ApplicationEmailSettings): string[] {
  return [
    ...checkRecipients(settings.alertRecipients),
    ...checkEmail('applicationReceived', settings.applicationReceived),
    ...checkEmail('acceptanceInvite', settings.acceptanceInvite),
  ]
}
