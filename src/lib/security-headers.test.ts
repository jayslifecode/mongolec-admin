import { describe, expect, test } from 'vitest'
import nextConfig from '../../next.config'

describe('next.config security headers', () => {
  test('hides x-powered-by and sets the hardening headers on all routes', async () => {
    expect(nextConfig.poweredByHeader).toBe(false)
    const rules = (await nextConfig.headers?.()) ?? []
    const all = rules.find((r) => r.source === '/:path*')
    const map = Object.fromEntries((all?.headers ?? []).map((h) => [h.key, h.value]))
    expect(map['X-Frame-Options']).toBe('DENY')
    expect(map['Content-Security-Policy']).toBe("frame-ancestors 'none'")
    expect(map['X-Content-Type-Options']).toBe('nosniff')
    expect(map['Referrer-Policy']).toBe('strict-origin-when-cross-origin')
    expect(map['Permissions-Policy']).toBe('camera=(), microphone=(), geolocation=()')
    expect(map['Strict-Transport-Security']).toBe('max-age=63072000; includeSubDomains')
  })
})
