import { describe, expect, test } from 'vitest'
import { partnershipStatusConfig } from './index'

// Mirrors the backend PartnershipStatus enum (prisma/schema.prisma).
const BACKEND_VALUES = ['PROPOSED', 'ACTIVE', 'INACTIVE', 'COMPLETED']

describe('partnershipStatusConfig', () => {
  test('has exactly the backend PartnershipStatus values', () => {
    expect(Object.keys(partnershipStatusConfig).sort()).toEqual([...BACKEND_VALUES].sort())
  })

  test('labels COMPLETED as Completed', () => {
    expect(partnershipStatusConfig.COMPLETED.label).toBe('Completed')
  })
})
