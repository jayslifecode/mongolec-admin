import { describe, expect, it } from 'vitest'
import { ORDER_STATUS_OPTIONS, SETTABLE_ORDER_STATUSES, statusSelectOptions } from './orders'

// Mirrors VALID_ORDER_STATUSES in the backend updateOrderStatus resolver.
const BACKEND_SETTABLE = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED']

describe('order status options', () => {
  it('only lets the admin set statuses the backend accepts', () => {
    expect([...SETTABLE_ORDER_STATUSES].sort()).toEqual([...BACKEND_SETTABLE].sort())
  })

  it('keeps every status available for display and filtering', () => {
    expect(ORDER_STATUS_OPTIONS).toEqual(expect.arrayContaining(['AWAITING_PAYMENT', 'PAID', 'EXPIRED', ...BACKEND_SETTABLE]))
  })

  it('shows a non-settable current status in the control without making it a choice for others', () => {
    expect(statusSelectOptions('PAID')).toEqual(['PAID', ...SETTABLE_ORDER_STATUSES])
    expect(statusSelectOptions('SHIPPED')).toEqual([...SETTABLE_ORDER_STATUSES])
  })
})
