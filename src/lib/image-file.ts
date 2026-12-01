/** Image types the backend's upload presign accepts (mongolec-backend upload.ts). */
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'] as const

/** Value for an image `<input accept>`. */
export const IMAGE_ACCEPT = ALLOWED_IMAGE_TYPES.join(',')

const UNSUPPORTED_IMAGE_MESSAGE = 'Please use JPG, PNG or WebP.'

/** A human message when the file is not an accepted image (HEIC from iPhones is the usual culprit), or null when fine. */
export function imageFileError(file: { type: string; name: string }): string | null {
  const isAllowed = (ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.type)
  return isAllowed ? null : UNSUPPORTED_IMAGE_MESSAGE
}
