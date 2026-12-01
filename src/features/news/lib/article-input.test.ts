import { describe, expect, test } from 'vitest'
import { buildArticleInput, type NewsArticleFormData } from './article-input'

const form: NewsArticleFormData = {
  title_en: ' T ', title_mn: ' Г ', slug: 'a', excerpt_en: '', excerpt_mn: '', subtitle_en: '', subtitle_mn: '',
  featuredImage: '', socialImage: '', categoryId: '', location_en: '', location_mn: '', source: '',
  byline_en: '', byline_mn: '', priority: 'NORMAL', status: 'DRAFT', isBreaking: false, isFeatured: false,
  metaTitle_en: '', metaTitle_mn: '', metaDescription_en: '', metaDescription_mn: '', keywords_en: 'a, b',
  keywords_mn: '', publishedAt: '', scheduledAt: '',
}

describe('buildArticleInput', () => {
  test('sends uppercase status and priority', () => {
    const input = buildArticleInput({ ...form, status: 'PUBLISHED', priority: 'BREAKING' }, { en: {}, mn: {} })
    expect(input.status).toBe('PUBLISHED')
    expect(input.priority).toBe('BREAKING')
  })

  test('trims titles and splits keywords', () => {
    const input = buildArticleInput(form, { en: {}, mn: {} })
    expect(input.title).toEqual({ en: 'T', mn: 'Г' })
    expect(input.keywords.en).toEqual(['a', 'b'])
  })
})
