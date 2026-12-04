import type { CustomQuestion, QuestionType, RoomingOption } from './types'

const MAX_QUESTION_ID_LENGTH = 40
const FALLBACK_QUESTION_ID = 'question'
const MAX_OPTION_VALUE_LENGTH = 40
const FALLBACK_OPTION_VALUE = 'OPTION'
const RESERVED_IDS = new Set(['__proto__', 'constructor', 'prototype'])

/** New list with the item at `index` moved by `delta` places (clamped); the input is not changed. */
export function moveItem<T>(list: readonly T[], index: number, delta: number): T[] {
  const target = index + delta
  if (index < 0 || index >= list.length || target < 0 || target >= list.length) return [...list]
  const next = [...list]
  const [item] = next.splice(index, 1)
  next.splice(target, 0, item)
  return next
}

export function replaceAt<T>(list: readonly T[], index: number, item: T): T[] {
  return list.map((existing, i) => (i === index ? item : existing))
}

export function removeAt<T>(list: readonly T[], index: number): T[] {
  return list.filter((_, i) => i !== index)
}

function withSuffix(base: string, taken: ReadonlySet<string>, join: string, maxLength?: number): string {
  if (!taken.has(base)) return base
  for (let n = 2; ; n += 1) {
    const suffix = `${join}${n}`
    const stem = maxLength ? base.slice(0, maxLength - suffix.length) : base
    const candidate = `${stem}${suffix}`
    if (!taken.has(candidate)) return candidate
  }
}

/** Stable question id from a label: lower-case, [a-z0-9-], at most 40 chars, unique among `taken`. */
export function questionIdFromLabel(label: string, taken: Iterable<string> = []): string {
  const slug = label
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, MAX_QUESTION_ID_LENGTH)
    .replace(/-+$/g, '')
  const base = RESERVED_IDS.has(slug) ? `${slug}-q` : slug
  return withSuffix(base || FALLBACK_QUESTION_ID, new Set(taken), '-', MAX_QUESTION_ID_LENGTH)
}

/** Stored value for a rooming option: upper-case, non-alphanumerics become `_`, unique among `taken`. */
export function optionValueFromLabel(label: string, taken: Iterable<string> = []): string {
  const value = label
    .toUpperCase()
    .normalize('NFKD')
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, MAX_OPTION_VALUE_LENGTH)
    .replace(/_+$/g, '')
  return withSuffix(value || FALLBACK_OPTION_VALUE, new Set(taken), '_', MAX_OPTION_VALUE_LENGTH)
}

/** A blank question for the builder; its id follows the label until the question is saved once. */
export function newQuestion(takenIds: Iterable<string>, type: QuestionType = 'SHORT_TEXT'): CustomQuestion {
  return { id: questionIdFromLabel('', takenIds), label: '', helpText: '', type, options: [], required: false }
}

/**
 * Sets a question's label. Ids already saved never change; an unsaved question's id is
 * regenerated from the label so the saved id reads well.
 */
export function relabelQuestion(
  questions: readonly CustomQuestion[],
  index: number,
  label: string,
  savedIds: ReadonlySet<string>
): CustomQuestion[] {
  const current = questions[index]
  if (!current) return [...questions]
  if (savedIds.has(current.id)) return replaceAt(questions, index, { ...current, label })
  const others = questions.filter((_, i) => i !== index).map((q) => q.id)
  return replaceAt(questions, index, { ...current, label, id: questionIdFromLabel(label, others) })
}

/** Same rule for rooming options: a saved option's value is immutable, a new one follows its label. */
export function relabelRoomingOption(
  options: readonly RoomingOption[],
  index: number,
  label: string,
  savedValues: ReadonlySet<string>
): RoomingOption[] {
  const current = options[index]
  if (!current) return [...options]
  if (savedValues.has(current.value)) return replaceAt(options, index, { ...current, label })
  const others = options.filter((_, i) => i !== index).map((o) => o.value)
  return replaceAt(options, index, { ...current, label, value: optionValueFromLabel(label, others) })
}
