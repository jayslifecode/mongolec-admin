const SEPARATOR = ', '

function joinNames(names: unknown[]): string {
  return names
    .filter((n): n is string => typeof n === 'string' && n.trim() !== '')
    .map((n) => n.trim())
    .join(SEPARATOR)
}

function fromObject(value: Record<string, unknown>): string {
  if (Array.isArray(value.names)) return joinNames(value.names)
  const localized = [value.en, value.mn].find((v): v is string => typeof v === 'string' && v.trim() !== '')
  return localized?.trim() ?? ''
}

/**
 * The API's `parkNames` is JSON and arrives in several shapes: a plain string, a JSON string such as
 * '{"names":["A","B"]}', an already-parsed object or array, or {en, mn}. Returns readable text.
 */
export function formatParkNames(value: unknown): string {
  if (value === null || value === undefined) return ''
  if (typeof value === 'string') {
    const text = value.trim()
    if (!text.startsWith('{') && !text.startsWith('[')) return value
    try {
      return formatParkNames(JSON.parse(text))
    } catch {
      return value
    }
  }
  if (Array.isArray(value)) return joinNames(value)
  if (typeof value === 'object') return fromObject(value as Record<string, unknown>)
  return ''
}
