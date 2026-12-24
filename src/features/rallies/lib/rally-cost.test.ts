import { describe, expect, it } from 'vitest'
import { EMPTY_COST_FORM, costFromForm, costToForm } from './rally-cost'

describe('costToForm', () => {
  it('reads the saved {amount, currency} cost', () => {
    expect(costToForm({ amount: 11000, currency: 'USD' })).toEqual({ amount: '11000', currency: 'USD' })
  })

  it('reads a bare number or a JSON string, defaulting to USD', () => {
    expect(costToForm(9500)).toEqual({ amount: '9500', currency: 'USD' })
    expect(costToForm('{"amount":12000,"currency":"EUR"}')).toEqual({ amount: '12000', currency: 'EUR' })
  })

  it('starts empty (USD) when the rally has no cost', () => {
    expect(costToForm(null)).toEqual(EMPTY_COST_FORM)
    expect(costToForm(undefined)).toEqual({ amount: '', currency: 'USD' })
    expect(costToForm('not json')).toEqual(EMPTY_COST_FORM)
  })
})

describe('costFromForm', () => {
  it('saves the amount and an upper-case currency', () => {
    expect(costFromForm({ amount: '11,000', currency: ' usd ' })).toEqual({ amount: 11000, currency: 'USD' })
  })

  it('defaults the currency to USD', () => {
    expect(costFromForm({ amount: '9500', currency: '' })).toEqual({ amount: 9500, currency: 'USD' })
  })

  it('saves nothing when the amount is empty, so the rally page hides Cost', () => {
    expect(costFromForm({ amount: '  ', currency: 'USD' })).toBeNull()
  })

  it('saves nothing for an amount that is not a number', () => {
    expect(costFromForm({ amount: 'abc', currency: 'USD' })).toBeNull()
  })
})
