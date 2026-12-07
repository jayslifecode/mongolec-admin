/** Mirrors mongolec-backend `src/libs/application-emails/email-settings.ts` (2026-12-07). */

export interface EditableEmail {
  subject: string
  heading: string
  paragraphs: string[]
  signOff: string
}

export interface InviteEmailText extends EditableEmail {
  buttonLabel: string
}

export interface ApplicationEmailSettings {
  version: 1
  /** Who gets "new application" and "acceptance letter received"; empty = `fallbackRecipient`. */
  alertRecipients: string[]
  applicationReceived: EditableEmail
  acceptanceInvite: InviteEmailText
}

export interface ApplicationEmailSettingsResult {
  settings: ApplicationEmailSettings
  defaults: ApplicationEmailSettings
  isDefault: boolean
  updatedAt: string | null
  fallbackRecipient: string
}

export type EditableEmailKey = 'applicationReceived' | 'acceptanceInvite'
export type ApplicationEmailKind = 'APPLICATION_RECEIVED' | 'ACCEPTANCE_INVITE'

export const EMAIL_KIND: Record<EditableEmailKey, ApplicationEmailKind> = {
  applicationReceived: 'APPLICATION_RECEIVED',
  acceptanceInvite: 'ACCEPTANCE_INVITE',
}

export const EMAIL_LABELS: Record<EditableEmailKey, string> = {
  applicationReceived: 'Application received email',
  acceptanceInvite: 'Acceptance link email',
}

/** Placeholders each email can fill, with what they become. */
export const EMAIL_PLACEHOLDERS: Record<EditableEmailKey, ReadonlyArray<readonly [string, string]>> = {
  applicationReceived: [
    ['first_name', "The applicant's first name"],
    ['last_name', "The applicant's last name"],
    ['rally', 'Rally title, e.g. Mongolia 2027'],
  ],
  acceptanceInvite: [
    ['first_name', "The rider's first name"],
    ['rally', 'Rally title, e.g. Mongolia 2027'],
  ],
}

export const MAX_RECIPIENTS = 10
