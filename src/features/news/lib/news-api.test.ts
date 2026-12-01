import { describe, expect, test } from 'vitest'
import { computeNewsStats, searchAndPaginate, toEnumFilter, type RawNewsArticle } from './news-api'

const make = (over: Partial<RawNewsArticle>): RawNewsArticle => ({
  id: 'x', slug: 'x', title: 'Title', status: 'DRAFT', priority: 'NORMAL', createdAt: '', updatedAt: '', ...over,
})

describe('toEnumFilter', () => {
  test('uppercases a string or the first array item', () => {
    expect(toEnumFilter('draft')).toBe('DRAFT')
    expect(toEnumFilter(['published', 'draft'])).toBe('PUBLISHED')
  })
  test('returns undefined for empty input', () => {
    expect(toEnumFilter(null)).toBeUndefined()
    expect(toEnumFilter('')).toBeUndefined()
  })
})

describe('searchAndPaginate', () => {
  const raw = [make({ id: '1', title: 'Alpha' }), make({ id: '2', title: 'Beta' }), make({ id: '3', title: 'Alphabet' })]
  test('filters by search and reports totals', () => {
    const r = searchAndPaginate(raw, 1, 10, 'alpha')
    expect(r.data.map((a) => a.id)).toEqual(['1', '3'])
    expect(r.totalItems).toBe(2)
  })
  test('returns the requested page', () => {
    const r = searchAndPaginate(raw, 2, 2)
    expect(r.data.map((a) => a.id)).toEqual(['3'])
    expect(r.totalPages).toBe(2)
  })
})

describe('computeNewsStats', () => {
  test('counts statuses case-insensitively', () => {
    const s = computeNewsStats([make({ status: 'PUBLISHED' }), make({ status: 'DRAFT', isBreaking: true }), make({ status: 'SCHEDULED', isFeatured: true })])
    expect(s).toEqual({ total: 3, published: 1, breaking: 1, featured: 1, drafts: 1, scheduled: 1 })
  })
})
