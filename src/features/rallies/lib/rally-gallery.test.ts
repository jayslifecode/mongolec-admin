import { describe, expect, it } from 'vitest'
import { parseGallery } from './rally-gallery'

describe('parseGallery', () => {
  it('keeps the image URLs of a stored gallery, in order', () => {
    expect(parseGallery(['https://b2/2.webp', 'https://b2/3.webp'])).toEqual(['https://b2/2.webp', 'https://b2/3.webp'])
  })

  it('reads a gallery stored as a JSON string and skips anything that is not a URL', () => {
    expect(parseGallery('["https://b2/a.webp", 4, ""]')).toEqual(['https://b2/a.webp'])
  })

  it('is empty when there is no gallery', () => {
    expect(parseGallery(null)).toEqual([])
    expect(parseGallery('not json')).toEqual([])
    expect(parseGallery({ url: 'https://b2/a.webp' })).toEqual([])
  })
})
