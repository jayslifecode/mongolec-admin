import { describe, expect, it, vi } from 'vitest'
import { entriesFromUrls, uploadGallery, type GalleryEntry } from './gallery-entries'

const file = (name: string) => new File(['x'], name, { type: 'image/jpeg' })
const pending = (id: string, name: string): GalleryEntry => ({ id, url: null, file: file(name), preview: `data:${name}` })

describe('entriesFromUrls', () => {
  it('turns saved URLs into entries that need no upload', () => {
    expect(entriesFromUrls(['https://b2/2.webp'])).toEqual([
      { id: 'saved-0', url: 'https://b2/2.webp', file: null, preview: 'https://b2/2.webp' },
    ])
  })
})

describe('uploadGallery', () => {
  it('uploads only new photos and returns every URL in the order shown', async () => {
    const upload = vi.fn(async (f: File) => `https://b2/uploads/${f.name}`)
    const entries = [pending('a', 'new-1.jpg'), ...entriesFromUrls(['https://b2/2.webp']), pending('b', 'new-2.jpg')]

    const result = await uploadGallery(entries, upload)

    expect(upload).toHaveBeenCalledTimes(2)
    expect(result.urls).toEqual(['https://b2/uploads/new-1.jpg', 'https://b2/2.webp', 'https://b2/uploads/new-2.jpg'])
    expect(result.entries.every((entry) => entry.file === null)).toBe(true)
  })

  it('stops at a failed upload so the rally is not saved without that photo', async () => {
    const upload = vi.fn(async () => {
      throw new Error('Upload failed with status: 500')
    })
    await expect(uploadGallery([pending('a', 'new.jpg')], upload)).rejects.toThrow('Upload failed with status: 500')
  })

  it('does not change the entries it was given', async () => {
    const entries = [pending('a', 'new.jpg')]
    await uploadGallery(entries, async () => 'https://b2/x.webp')
    expect(entries[0].url).toBeNull()
  })
})
