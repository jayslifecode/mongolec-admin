/** One photo in a gallery editor: saved (has a URL) or new/rotated (has a file still to upload). */
export interface GalleryEntry {
  id: string
  url: string | null
  file: File | null
  /** What the thumbnail shows: the saved URL, or a data URL of the new file. */
  preview: string
}

export function entriesFromUrls(urls: readonly string[]): GalleryEntry[] {
  return urls.map((url, index) => ({ id: `saved-${index}`, url, file: null, preview: url }))
}

export interface UploadedGallery {
  entries: GalleryEntry[]
  urls: string[]
}

/**
 * Uploads the photos that are not saved yet, one at a time, and returns every URL in the order
 * shown. A failed upload throws, so the caller can stop instead of saving a gallery missing a photo.
 */
export async function uploadGallery(
  entries: readonly GalleryEntry[],
  upload: (file: File) => Promise<string>
): Promise<UploadedGallery> {
  const done: GalleryEntry[] = []
  for (const entry of entries) {
    if (entry.file) {
      const url = await upload(entry.file)
      done.push({ ...entry, url, file: null, preview: url })
    } else if (entry.url) {
      done.push(entry)
    }
  }
  return { entries: done, urls: done.map((entry) => entry.url as string) }
}
