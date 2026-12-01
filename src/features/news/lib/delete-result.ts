interface DeleteMutationResult {
  data?: unknown
  error?: { message: string } | null
}

/** Throws unless a delete mutation reported success, so callers never toast "deleted" for a failed delete. */
export function assertDeleted(result: DeleteMutationResult, field: string, fallbackMessage: string): void {
  if (result.error) throw new Error(result.error.message || fallbackMessage)
  const data = result.data as Record<string, unknown> | null | undefined
  if (data?.[field] !== true) throw new Error(fallbackMessage)
}
