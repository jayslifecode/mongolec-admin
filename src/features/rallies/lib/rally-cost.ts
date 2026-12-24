/**
 * A rally's cost (`rally.cost` JSON, e.g. {"amount": 11000, "currency": "USD"}), shown on the
 * public rally page as "Cost" (feedback 2026-12-23). An empty amount saves nothing, and the
 * rally page then leaves Cost out.
 */
import { parseAmount } from './rally-schema'

export interface RallyCost {
  amount: number
  currency: string
}

export interface RallyCostForm {
  amount: string
  currency: string
}

const DEFAULT_CURRENCY = 'USD'

export const EMPTY_COST_FORM: RallyCostForm = { amount: '', currency: DEFAULT_CURRENCY }

/** Accepts the saved cost as an object, a bare number (USD) or a JSON string. */
export function costToForm(cost: unknown): RallyCostForm {
  if (typeof cost === 'number') return { amount: String(cost), currency: DEFAULT_CURRENCY }
  if (typeof cost === 'string') {
    try {
      return costToForm(JSON.parse(cost))
    } catch {
      return EMPTY_COST_FORM
    }
  }
  if (!cost || typeof cost !== 'object') return EMPTY_COST_FORM
  const { amount, currency } = cost as Record<string, unknown>
  if (typeof amount !== 'number') return EMPTY_COST_FORM
  return {
    amount: String(amount),
    currency: typeof currency === 'string' && currency.trim() ? currency.trim() : DEFAULT_CURRENCY,
  }
}

/** null (no cost) when the amount is empty or not a valid amount. */
export function costFromForm(form: RallyCostForm): RallyCost | null {
  const amount = parseAmount(form.amount)
  if (amount === null || !Number.isFinite(amount) || amount < 0) return null
  return { amount, currency: form.currency.trim().toUpperCase() || DEFAULT_CURRENCY }
}
