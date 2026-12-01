const ADMIN_ORIGIN = 'https://admin.mongolec.org'
// Control characters and whitespace: browsers strip tabs/newlines, so '/\t/evil.com' would become '//evil.com'.
const UNSAFE_CHARS = /[\u0000- \u007f-\u009f]/

/** Only same-site paths are allowed as a post-login redirect (blocks //evil.com, absolute URLs and control-character tricks). */
export function safeRedirectPath(path?: string | null): string {
  if (!path || !path.startsWith('/')) return '/'
  if (path.startsWith('//') || path.startsWith('/\\')) return '/'
  if (UNSAFE_CHARS.test(path)) return '/'
  try {
    if (new URL(path, ADMIN_ORIGIN).origin !== ADMIN_ORIGIN) return '/'
  } catch {
    return '/'
  }
  return path
}
