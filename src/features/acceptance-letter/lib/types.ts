export type QuestionType = 'SHORT_TEXT' | 'LONG_TEXT' | 'SINGLE_CHOICE' | 'MULTI_CHOICE' | 'YES_NO'

export interface CustomQuestion {
  id: string
  label: string
  helpText?: string
  type: QuestionType
  options: string[]
  required: boolean
}

export interface RoomingOption {
  value: string
  label: string
  description: string
}

export interface AcceptanceLetterTemplate {
  version: 1
  letter: { title: string; paragraphs: string[]; signOff: string }
  commitment: { intro: string; items: string[]; payment: string[]; agreement: string }
  liability: { documentUrl: string; agreementBefore: string; linkText: string; agreementAfter: string }
  /** `required`: riders must add a photo and bio (off = optional). */
  photoBio: { intro: string; required: boolean }
  details: {
    shippingAddress: { enabled: boolean; label: string }
    tshirtSize: { enabled: boolean; label: string; options: string[] }
    dietaryRestrictions: { enabled: boolean; label: string; placeholder: string }
    roomingPreference: { enabled: boolean; label: string; options: RoomingOption[] }
    roommatePreference: { enabled: boolean; label: string }
    passport: { enabled: boolean; label: string }
    questions: { enabled: boolean; label: string }
  }
  customQuestions: CustomQuestion[]
}

/** Same shape as the template, every string already filled in for one rally and rider. */
export type RenderedAcceptanceLetter = AcceptanceLetterTemplate

export interface AcceptanceLetterTemplateResult {
  template: AcceptanceLetterTemplate
  defaults: AcceptanceLetterTemplate
  isDefault: boolean
  updatedAt?: string | null
}

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  SHORT_TEXT: 'Short answer',
  LONG_TEXT: 'Long answer',
  SINGLE_CHOICE: 'Pick one',
  MULTI_CHOICE: 'Pick several',
  YES_NO: 'Yes / No',
}

export const CHOICE_TYPES: QuestionType[] = ['SINGLE_CHOICE', 'MULTI_CHOICE']

export function isChoiceType(type: QuestionType): boolean {
  return CHOICE_TYPES.includes(type)
}
