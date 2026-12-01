import { describe, expect, it } from 'vitest'
import { safeRedirectPath } from './safe-redirect'

describe('safeRedirectPath', () => {
  it('keeps same-site paths', () => {
    expect(safeRedirectPath('/merch/orders?x=1')).toBe('/merch/orders?x=1')
  })
  it('falls back to the dashboard when empty', () => {
    expect(safeRedirectPath(undefined)).toBe('/')
    expect(safeRedirectPath('')).toBe('/')
  })
  it('rejects absolute and protocol-relative URLs', () => {
    expect(safeRedirectPath('https://evil.com')).toBe('/')
    expect(safeRedirectPath('//evil.com')).toBe('/')
    expect(safeRedirectPath('/\\evil.com')).toBe('/')
    expect(safeRedirectPath('javascript:alert(1)')).toBe('/')
  })
  it('rejects control characters and whitespace that browsers strip or reinterpret', () => {
    expect(safeRedirectPath('/\t/evil.com')).toBe('/')
    expect(safeRedirectPath('/\n/evil.com')).toBe('/')
    expect(safeRedirectPath('/\r/evil.com')).toBe('/')
    expect(safeRedirectPath('/a b')).toBe('/')
    expect(safeRedirectPath('/a\u0000b')).toBe('/')
  })
  it('keeps paths whose resolved origin is the admin origin', () => {
    expect(safeRedirectPath('/news?page=2#top')).toBe('/news?page=2#top')
  })
})
