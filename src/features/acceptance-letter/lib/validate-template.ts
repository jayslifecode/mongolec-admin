import { isChoiceType, type AcceptanceLetterTemplate } from './types'

/** Limits from the template contract; the server enforces the same ones. */
export const LIMITS = {
  title: 200,
  signOff: 300,
  paragraph: 3000,
  paragraphs: { min: 1, max: 20 },
  commitmentItems: { min: 0, max: 30 },
  payment: { min: 0, max: 20 },
  label: 300,
  helpText: 500,
  tshirtOptions: { min: 1, max: 20 },
  option: 120,
  roomingOptions: { min: 1, max: 10 },
  roomingDescription: 300,
  customQuestions: { min: 0, max: 30 },
  choiceOptions: { min: 2, max: 20 },
  documentUrl: 500,
} as const

const QUESTION_ID_PATTERN = /^[a-z0-9-]{1,40}$/
const ROOMING_VALUE_PATTERN = /^[A-Z0-9_]{1,40}$/
const RESERVED_IDS = new Set(['__proto__', 'constructor', 'prototype'])

function textProblems(name: string, value: string, max: number, required = true): string[] {
  const trimmed = value.trim()
  const problems: string[] = []
  if (required && !trimmed) problems.push(`${name} is empty.`)
  if (trimmed.length > max) problems.push(`${name} is longer than ${max} characters.`)
  problems.push(...bracketProblems(name, trimmed))
  return problems
}

/** `[[ ]]` rules: no nesting, and at most one `||` inside one pair. */
export function bracketProblems(name: string, value: string): string[] {
  const problems: string[] = []
  let depth = 0
  let separators = 0
  for (let i = 0; i < value.length - 1; i += 1) {
    const pair = value.slice(i, i + 2)
    if (pair === '[[') {
      if (depth > 0) {
        problems.push(`${name}: [[ ]] cannot be nested.`)
        break
      }
      depth = 1
      separators = 0
      i += 1
    } else if (pair === ']]' && depth > 0) {
      depth = 0
      i += 1
    } else if (pair === '||' && depth > 0) {
      separators += 1
      if (separators > 1) {
        problems.push(`${name}: only one || is allowed inside [[ ]].`)
        break
      }
      i += 1
    }
  }
  return problems
}

function listProblems(name: string, list: readonly string[], min: number, max: number, maxEach: number): string[] {
  const problems: string[] = []
  if (list.length < min) problems.push(`${name}: add at least ${min}.`)
  if (list.length > max) problems.push(`${name}: at most ${max} allowed.`)
  list.forEach((text, i) => problems.push(...textProblems(`${name} ${i + 1}`, text, maxEach)))
  return problems
}

/** https link, or a single-slash site path; no whitespace or backslashes anywhere. */
export function isValidDocumentUrl(url: string): boolean {
  if (/[\s\\]/.test(url)) return false
  if (url.startsWith('/')) return !url.startsWith('//')
  return /^https:\/\/\S+$/i.test(url)
}

function liabilityProblems({ liability }: AcceptanceLetterTemplate): string[] {
  const url = liability.documentUrl.trim()
  return [
    ...(isValidDocumentUrl(url) ? [] : ['The liability document link must start with https:// or /, with no spaces.']),
    ...(url.length > LIMITS.documentUrl ? [`The liability document link is longer than ${LIMITS.documentUrl} characters.`] : []),
    ...textProblems('Liability agreement text', liability.agreementBefore, LIMITS.paragraph),
    ...textProblems('Liability link text', liability.linkText, LIMITS.label),
    ...textProblems('Liability agreement ending', liability.agreementAfter, LIMITS.paragraph, false),
  ]
}

function questionProblems(template: AcceptanceLetterTemplate): string[] {
  const problems: string[] = []
  const seen = new Set<string>()
  const { max } = LIMITS.customQuestions
  if (template.customQuestions.length > max) problems.push(`At most ${max} questions.`)
  template.customQuestions.forEach((q, i) => {
    const name = q.label.trim() ? `Question "${q.label.trim()}"` : `Question ${i + 1}`
    problems.push(...textProblems(`Question ${i + 1}`, q.label, LIMITS.label))
    problems.push(...textProblems(`${name} help text`, q.helpText ?? '', LIMITS.helpText, false))
    if (!QUESTION_ID_PATTERN.test(q.id) || RESERVED_IDS.has(q.id)) problems.push(`${name} has an invalid id.`)
    else if (seen.has(q.id)) problems.push(`Two questions share the id "${q.id}".`)
    seen.add(q.id)
    if (!isChoiceType(q.type)) return
    problems.push(...listProblems(`${name} option`, q.options, 0, LIMITS.choiceOptions.max, LIMITS.option))
    if (q.options.length < LIMITS.choiceOptions.min) problems.push(`${name} needs at least ${LIMITS.choiceOptions.min} options.`)
    if (new Set(q.options.map((o) => o.trim())).size !== q.options.length) problems.push(`${name} has the same option twice.`)
  })
  return problems
}

function roomingProblems(options: AcceptanceLetterTemplate['details']['roomingPreference']['options']): string[] {
  const { min, max } = LIMITS.roomingOptions
  const problems: string[] = []
  if (options.length < min) problems.push('Rooming preference needs at least one option.')
  if (options.length > max) problems.push(`Rooming preference: at most ${max} options.`)
  const seen = new Set<string>()
  options.forEach((o, i) => {
    problems.push(...textProblems(`Rooming option ${i + 1}`, o.label, LIMITS.option))
    problems.push(...textProblems(`Rooming option ${i + 1} description`, o.description, LIMITS.roomingDescription, false))
    if (!ROOMING_VALUE_PATTERN.test(o.value)) problems.push(`Rooming option ${i + 1} has an invalid value.`)
    else if (seen.has(o.value)) problems.push(`Two rooming options share the value "${o.value}".`)
    seen.add(o.value)
  })
  return problems
}

const DETAIL_NAMES = {
  shippingAddress: 'Shipping address',
  tshirtSize: 'T-shirt size',
  dietaryRestrictions: 'Dietary restrictions',
  roomingPreference: 'Rooming preference',
  roommatePreference: 'Preferred roommate',
  passport: 'Passport',
  questions: 'Questions',
} as const

/** Only fields that are switched on are checked; the server falls back to defaults for the rest. */
function detailProblems({ details }: AcceptanceLetterTemplate): string[] {
  const problems: string[] = []
  for (const [key, name] of Object.entries(DETAIL_NAMES)) {
    const field = details[key as keyof typeof DETAIL_NAMES]
    if (field.enabled) problems.push(...textProblems(`${name} label`, field.label, LIMITS.label))
  }
  if (details.tshirtSize.enabled) {
    const { min, max } = LIMITS.tshirtOptions
    problems.push(...listProblems('T-shirt size option', details.tshirtSize.options, min, max, LIMITS.option))
  }
  if (details.dietaryRestrictions.enabled) {
    problems.push(...textProblems('Dietary restrictions placeholder', details.dietaryRestrictions.placeholder, LIMITS.label, false))
  }
  if (details.roomingPreference.enabled) problems.push(...roomingProblems(details.roomingPreference.options))
  return problems
}

/** Every problem found in a draft, as plain sentences; an empty list means it is fine to save. */
export function validateTemplate(template: AcceptanceLetterTemplate): string[] {
  const { letter, commitment, photoBio } = template
  const { paragraphs, commitmentItems, payment } = LIMITS
  const problems = [
    ...textProblems('Letter title', letter.title, LIMITS.title),
    ...listProblems('Letter paragraph', letter.paragraphs, paragraphs.min, paragraphs.max, LIMITS.paragraph),
    ...textProblems('Sign-off', letter.signOff, LIMITS.signOff),
    ...textProblems('Commitment introduction', commitment.intro, LIMITS.paragraph),
    ...listProblems('Commitment item', commitment.items, commitmentItems.min, commitmentItems.max, LIMITS.paragraph),
    ...listProblems('Payment paragraph', commitment.payment, payment.min, payment.max, LIMITS.paragraph),
    ...textProblems('Commitment agreement', commitment.agreement, LIMITS.paragraph),
    ...liabilityProblems(template),
    ...textProblems('Photo & bio introduction', photoBio.intro, LIMITS.paragraph, false),
    ...detailProblems(template),
    ...questionProblems(template),
  ]
  return [...new Set(problems)]
}
