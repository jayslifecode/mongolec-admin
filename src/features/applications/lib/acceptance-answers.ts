import { formatResponse, roomingLabel } from './format-response'

export interface CustomAnswer {
  id: string
  label: string
  answer: string
}

export interface AnswerRow {
  label: string
  value: string
  isLongText?: boolean
}

interface BuiltInAnswers {
  shippingAddress?: unknown
  tshirtSize?: string | null
  dietaryRestrictions?: string | null
  roomingPreference?: string | null
  roommatePreference?: string | null
  questions?: string | null
}

/**
 * The built-in answers worth showing. Fields the team switched off are stored empty
 * ("" or {}), so empty rows are left out instead of showing blanks.
 */
export function builtInAnswerRows(acceptance: BuiltInAnswers): AnswerRow[] {
  const rows: (AnswerRow | null)[] = [
    row('Shipping address', formatResponse(acceptance.shippingAddress)),
    row('T-shirt size', formatResponse(acceptance.tshirtSize)),
    row('Dietary', formatResponse(acceptance.dietaryRestrictions)),
    row('Rooming', roomingLabel(acceptance.roomingPreference)),
    row('Preferred roommate', formatResponse(acceptance.roommatePreference)),
    row('Questions', formatResponse(acceptance.questions), true),
  ]
  return rows.filter((r): r is AnswerRow => r !== null)
}

function row(label: string, value: string | undefined, isLongText = false): AnswerRow | null {
  return value ? { label, value, isLongText } : null
}

/** Custom question answers from the JSON snapshot; ignores anything that is not `{ id, label, answer }`. */
export function customAnswerList(value: unknown): CustomAnswer[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((entry): CustomAnswer[] => {
    if (!entry || typeof entry !== 'object') return []
    const { id, label, answer } = entry as Record<string, unknown>
    if (typeof label !== 'string') return []
    return [{ id: typeof id === 'string' ? id : label, label, answer: typeof answer === 'string' ? answer : (formatResponse(answer) ?? '') }]
  })
}
