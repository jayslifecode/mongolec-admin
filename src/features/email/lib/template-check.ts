import type { EmailTemplateDetail } from './types'

export const UNSUBSCRIBE_VARIABLE = 'UNSUBSCRIBE_LINK'

/** Variables a template designer can use, shown in the "how to add it" note. */
export const TEMPLATE_VARIABLES: readonly { name: string; description: string }[] = [
  { name: 'RECIPIENT_NAME', description: 'the first name, or "there" when we do not have one' },
  { name: 'UNSUBSCRIBE_LINK', description: 'the unsubscribe link (required)' },
]

export const variableTag = (name: string): string => `{{{${name}}}}`

/** A template can only be sent when it carries an unsubscribe link (the API enforces it too). */
export function templateHasUnsubscribeLink(template: Pick<EmailTemplateDetail, 'hasUnsubscribeLink' | 'html'>): boolean {
  return template.hasUnsubscribeLink || template.html.includes(UNSUBSCRIBE_VARIABLE)
}

/** The subject to send: what the admin typed, else the template's own. Empty when neither. */
export function effectiveSubject(typed: string, template: Pick<EmailTemplateDetail, 'subject'> | null): string {
  return typed.trim() || template?.subject?.trim() || ''
}
