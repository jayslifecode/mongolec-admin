import { describe, expect, test } from 'vitest'
import { formatParkNames } from './park-names'

describe('formatParkNames', () => {
  test('joins the names from a JSON string of the {"names": [...]} shape', () => {
    expect(formatParkNames('{"names":["Hustai National Park","Khustain Nuruu National Park"]}')).toBe(
      'Hustai National Park, Khustain Nuruu National Park'
    )
  })

  test('returns a plain string unchanged', () => {
    expect(formatParkNames('Hustai National Park')).toBe('Hustai National Park')
  })

  test('handles an already-parsed {names} object', () => {
    expect(formatParkNames({ names: ['A', 'B'] })).toBe('A, B')
  })

  test('handles an array of names and a JSON string array', () => {
    expect(formatParkNames(['A', 'B'])).toBe('A, B')
    expect(formatParkNames('["A","B"]')).toBe('A, B')
  })

  test('handles an {en, mn} object, preferring English', () => {
    expect(formatParkNames({ en: 'Park', mn: 'Цэцэрлэгт хүрээлэн' })).toBe('Park')
    expect(formatParkNames({ en: '', mn: 'Хүрээлэн' })).toBe('Хүрээлэн')
  })

  test('falls back to the raw text for malformed JSON', () => {
    expect(formatParkNames('{"names": [oops')).toBe('{"names": [oops')
  })

  test('returns an empty string for null, undefined or unknown shapes', () => {
    expect(formatParkNames(null)).toBe('')
    expect(formatParkNames(undefined)).toBe('')
    expect(formatParkNames(42)).toBe('')
    expect(formatParkNames({ other: 1 })).toBe('')
  })

  test('skips blank entries', () => {
    expect(formatParkNames({ names: ['A', '', '  ', 'B'] })).toBe('A, B')
  })
})
