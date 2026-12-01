import { describe, expect, test } from 'vitest'
import { IMAGE_ACCEPT, imageFileError } from './image-file'

describe('imageFileError', () => {
  test.each(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'])('accepts %s', (type) => {
    expect(imageFileError({ type, name: 'a' })).toBeNull()
  })

  test('tells the user to use JPG, PNG or WebP for HEIC', () => {
    expect(imageFileError({ type: 'image/heic', name: 'IMG_1.HEIC' })).toBe('Please use JPG, PNG or WebP.')
  })

  test('detects HEIC by extension when the browser reports no type', () => {
    expect(imageFileError({ type: '', name: 'IMG_1.heif' })).toBe('Please use JPG, PNG or WebP.')
  })

  test('rejects other formats such as svg or tiff with the same message', () => {
    expect(imageFileError({ type: 'image/svg+xml', name: 'a.svg' })).toBe('Please use JPG, PNG or WebP.')
    expect(imageFileError({ type: 'image/tiff', name: 'a.tif' })).toBe('Please use JPG, PNG or WebP.')
  })

  test('rejects non-images', () => {
    expect(imageFileError({ type: 'application/pdf', name: 'a.pdf' })).toBe('Please use JPG, PNG or WebP.')
  })

  test('accept attribute lists exactly the allowed types', () => {
    expect(IMAGE_ACCEPT.split(',')).toEqual(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'])
  })
})
