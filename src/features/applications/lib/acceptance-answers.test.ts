import { describe, expect, it } from 'vitest'
import { builtInAnswerRows, customAnswerList } from './acceptance-answers'

describe('builtInAnswerRows', () => {
  it('hides answers for fields the team switched off', () => {
    const rows = builtInAnswerRows({
      shippingAddress: {},
      tshirtSize: '',
      dietaryRestrictions: '',
      roomingPreference: '',
      roommatePreference: null,
      questions: null,
    })
    expect(rows).toEqual([])
  })

  it('shows answers that are filled in, with the rooming label', () => {
    const rows = builtInAnswerRows({
      shippingAddress: { street: '1 Main St', city: 'Reno' },
      tshirtSize: 'M',
      roomingPreference: 'TWIN',
      questions: 'See you there',
    })
    expect(rows.map((r) => r.label)).toEqual(['Shipping address', 'T-shirt size', 'Rooming', 'Questions'])
    expect(rows[0].value).toBe('1 Main St, Reno')
    expect(rows[2].value).toMatch(/Twin/)
  })
})

describe('customAnswerList', () => {
  it('returns [] for null, empty or malformed values', () => {
    expect(customAnswerList(null)).toEqual([])
    expect(customAnswerList([])).toEqual([])
    expect(customAnswerList('x')).toEqual([])
    expect(customAnswerList([null, 5, { id: 'a' }])).toEqual([])
  })

  it('keeps well-formed answers in order', () => {
    expect(customAnswerList([{ id: 'jacket', label: 'Jacket size', answer: 'L' }])).toEqual([
      { id: 'jacket', label: 'Jacket size', answer: 'L' },
    ])
  })
})
