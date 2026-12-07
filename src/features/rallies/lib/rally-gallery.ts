function imageUrls(value: unknown[]): string[] {
  return value.filter((item): item is string => typeof item === 'string' && item.trim() !== '')
}

/** The rally's gallery photo URLs, in order (stored as a JSON array, or occasionally its string form). */
export function parseGallery(value: unknown): string[] {
  if (Array.isArray(value)) return imageUrls(value)
  if (typeof value !== 'string') return []
  try {
    const parsed: unknown = JSON.parse(value)
    return Array.isArray(parsed) ? imageUrls(parsed) : []
  } catch {
    return []
  }
}
