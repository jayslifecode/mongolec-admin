import { describe, expect, it } from 'vitest'
import { validateTemplate } from './validate-template'
import type { AcceptanceLetterTemplate } from './types'

export const SAMPLE_TEMPLATE: AcceptanceLetterTemplate = {
  version: 1,
  letter: { title: 'Acceptance Letter', paragraphs: ['Dear {first_name},'], signOff: 'Sincerely,\nThe Team' },
  commitment: { intro: 'Intro', items: ['One'], payment: ['Pay'], agreement: 'I agree' },
  liability: {
    documentUrl: '/documents/release.pdf',
    agreementBefore: 'I read the',
    linkText: 'agreement',
    agreementAfter: '.',
  },
  photoBio: { intro: 'Photo', required: false },
  details: {
    shippingAddress: { enabled: true, label: 'Address' },
    tshirtSize: { enabled: true, label: 'T-shirt', options: ['S', 'M'] },
    dietaryRestrictions: { enabled: true, label: 'Diet', placeholder: '' },
    roomingPreference: {
      enabled: true,
      label: 'Rooming',
      options: [{ value: 'TWIN', label: 'Twin', description: 'Shared' }],
    },
    roommatePreference: { enabled: true, label: 'Roommate' },
    passport: { enabled: true, label: 'Passport' },
    questions: { enabled: true, label: 'Questions' },
  },
  customQuestions: [],
}

const edit = (change: (t: AcceptanceLetterTemplate) => AcceptanceLetterTemplate) => validateTemplate(change(SAMPLE_TEMPLATE))

describe('validateTemplate', () => {
  it('accepts a complete template', () => {
    expect(validateTemplate(SAMPLE_TEMPLATE)).toEqual([])
  })

  it('needs at least one letter paragraph and no empty items', () => {
    expect(edit((t) => ({ ...t, letter: { ...t.letter, paragraphs: [] } }))).toHaveLength(1)
    expect(edit((t) => ({ ...t, commitment: { ...t.commitment, items: ['One', ' '] } }))).toEqual(['Commitment item 2 is empty.'])
  })

  it('rejects over-long paragraphs', () => {
    const problems = edit((t) => ({ ...t, letter: { ...t.letter, paragraphs: ['x'.repeat(3001)] } }))
    expect(problems[0]).toMatch(/longer than 3000/)
  })

  it('accepts https and site-path document links only', () => {
    const withUrl = (documentUrl: string) => edit((t) => ({ ...t, liability: { ...t.liability, documentUrl } }))
    expect(withUrl('https://example.com/a.pdf')).toEqual([])
    expect(withUrl('http://example.com/a.pdf')).toHaveLength(1)
    expect(withUrl('//evil.example/a.pdf')).toHaveLength(1)
    expect(withUrl('javascript:alert(1)')).toHaveLength(1)
    expect(withUrl('/docs/a b.pdf')).toHaveLength(1)
    expect(withUrl('/docs\\a.pdf')).toHaveLength(1)
    expect(withUrl('https://example.com/a b')).toHaveLength(1)
  })

  it('ignores options of switched-off fields', () => {
    const problems = edit((t) => ({
      ...t,
      details: { ...t.details, tshirtSize: { enabled: false, label: '', options: [] } },
    }))
    expect(problems).toEqual([])
  })

  it('checks custom questions: label, id, duplicate ids and choice options', () => {
    const base = { id: 'jacket', label: 'Jacket', type: 'SINGLE_CHOICE' as const, options: ['S'], required: false }
    const problems = edit((t) => ({
      ...t,
      customQuestions: [base, { ...base, label: 'Other', options: ['S', 'M'] }, { ...base, id: 'Bad Id', label: '' }],
    }))
    expect(problems).toEqual(
      expect.arrayContaining([
        'Question "Jacket" needs at least 2 options.',
        'Two questions share the id "jacket".',
        'Question 3 is empty.',
        'Question 3 has an invalid id.',
      ])
    )
  })

  it('requires the title, sign-off, introduction, agreement and liability texts', () => {
    const problems = edit((t) => ({
      ...t,
      letter: { ...t.letter, title: '', signOff: ' ' },
      commitment: { ...t.commitment, intro: '', agreement: '' },
      liability: { ...t.liability, agreementBefore: '', linkText: '' },
    }))
    expect(problems).toEqual(
      expect.arrayContaining([
        'Letter title is empty.',
        'Sign-off is empty.',
        'Commitment introduction is empty.',
        'Commitment agreement is empty.',
        'Liability agreement text is empty.',
        'Liability link text is empty.',
      ])
    )
  })

  it('applies the per-field length limits', () => {
    const problems = edit((t) => ({
      ...t,
      letter: { ...t.letter, title: 'x'.repeat(201), signOff: 'x'.repeat(301) },
    }))
    expect(problems).toEqual(['Letter title is longer than 200 characters.', 'Sign-off is longer than 300 characters.'])
  })

  it('checks rooming options and t-shirt sizes only while the field is on', () => {
    const on = edit((t) => ({
      ...t,
      details: { ...t.details, roomingPreference: { enabled: true, label: 'R', options: [{ value: 'a', label: '', description: '' }] } },
    }))
    expect(on).toEqual(expect.arrayContaining(['Rooming option 1 is empty.', 'Rooming option 1 has an invalid value.']))
    const off = edit((t) => ({
      ...t,
      details: { ...t.details, roomingPreference: { enabled: false, label: '', options: [] } },
    }))
    expect(off).toEqual([])
  })

  it('rejects reserved question ids and duplicate choices', () => {
    const q = { id: 'constructor', label: 'A', type: 'MULTI_CHOICE' as const, options: ['x', 'x'], required: false }
    const problems = edit((t) => ({ ...t, customQuestions: [q] }))
    expect(problems).toEqual(
      expect.arrayContaining(['Question "A" has an invalid id.', 'Question "A" has the same option twice.'])
    )
  })

  it('flags nested [[ ]] and more than one || inside [[ ]]', () => {
    const nested = edit((t) => ({ ...t, photoBio: { ...t.photoBio, intro: 'a [[b [[c]] d]]' } }))
    expect(nested[0]).toMatch(/cannot be nested/)
    const many = edit((t) => ({ ...t, photoBio: { ...t.photoBio, intro: '[[A||B||C]]' } }))
    expect(many[0]).toMatch(/only one \|\|/)
    expect(edit((t) => ({ ...t, photoBio: { ...t.photoBio, intro: '[[A||B]] and [[{x}]]' } }))).toEqual([])
  })
})
