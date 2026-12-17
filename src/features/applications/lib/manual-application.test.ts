import { describe, expect, test } from 'vitest'
import { handEnteredNote, manualApplicationProblems, rallyChoices, toManualApplicationInput, type ManualApplicationForm } from './manual-application'

const FORM: ManualApplicationForm = {
  rallyId: 'rally-ro',
  firstName: ' Bill ',
  lastName: 'Marsh',
  email: ' Bill.Marsh@Example.com ',
  phone: '',
  country: ' USA ',
  approve: true,
}

describe('manualApplicationProblems', () => {
  test('a complete form has no problems', () => {
    expect(manualApplicationProblems(FORM)).toEqual([])
  })

  test('lists every missing or wrong answer', () => {
    expect(manualApplicationProblems({ ...FORM, rallyId: '', firstName: ' ', lastName: '', email: 'bill' })).toEqual([
      'Choose a rally.',
      'Add the first name.',
      'Add the last name.',
      'Not an email address: bill',
    ])
    expect(manualApplicationProblems({ ...FORM, email: '' })).toEqual(['Add the email address.'])
  })
})

test('toManualApplicationInput trims, lower-cases the email and leaves blank extras out', () => {
  expect(toManualApplicationInput(FORM)).toEqual({
    rallyId: 'rally-ro',
    firstName: 'Bill',
    lastName: 'Marsh',
    email: 'bill.marsh@example.com',
    phone: null,
    country: 'USA',
    approve: true,
  })
})

test('rallyChoices offers rallies that have not started yet, soonest first', () => {
  const now = new Date('2026-12-17T00:00:00Z')
  const rallies = [
    { id: 'mn27', title: { en: 'Mongolia 2027', mn: '' }, startDate: '2027-08-16T00:00:00.000Z' },
    { id: 'mn26', title: { en: 'Mongolia 2026', mn: '' }, startDate: '2026-08-16T00:00:00.000Z' },
    { id: 'ro27', title: 'Romania 2027', startDate: '2027-07-17T00:00:00.000Z' },
    { id: 'tbd', title: { en: 'Next adventure', mn: '' }, startDate: null },
  ]
  expect(rallyChoices(rallies, now)).toEqual([
    { id: 'ro27', label: 'Romania 2027' },
    { id: 'mn27', label: 'Mongolia 2027' },
    { id: 'tbd', label: 'Next adventure' },
  ])
})

test('handEnteredNote explains an application added by hand, and nothing else', () => {
  expect(handEnteredNote('Added by Mia Manager')).toBe(
    'Added by Mia Manager. The rider did not fill in the application form, so most answers below are empty.'
  )
  expect(handEnteredNote('website')).toBeNull()
  expect(handEnteredNote(null)).toBeNull()
})

test('rallyChoices keeps a rally on the day it starts', () => {
  const rallies = [{ id: 'ro27', title: 'Romania 2027', startDate: '2027-07-17T00:00:00.000Z' }]
  expect(rallyChoices(rallies, new Date('2027-07-17T15:00:00Z'))).toEqual([{ id: 'ro27', label: 'Romania 2027' }])
  expect(rallyChoices(rallies, new Date('2027-07-18T00:30:00Z'))).toEqual([])
})
