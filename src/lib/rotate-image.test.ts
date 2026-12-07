import { describe, expect, it } from 'vitest'
import { rotatedFileName, rotatedOutputType, rotatedSize, sourceForCanvas } from './rotate-image'

describe('rotatedSize', () => {
  it('swaps width and height for a quarter or three-quarter turn', () => {
    expect(rotatedSize(900, 675, 1)).toEqual({ width: 675, height: 900 })
    expect(rotatedSize(900, 675, 3)).toEqual({ width: 675, height: 900 })
  })

  it('keeps them for a half turn', () => {
    expect(rotatedSize(900, 675, 2)).toEqual({ width: 900, height: 675 })
  })
})

describe('sourceForCanvas', () => {
  it('asks the storage for a fresh copy so the browser cannot reuse one fetched without CORS', () => {
    expect(sourceForCanvas('https://b2.example/rfr/riders/bill.webp', 42)).toBe('https://b2.example/rfr/riders/bill.webp?rotate=42')
    expect(sourceForCanvas('https://b2.example/a.jpg?v=1', 42)).toBe('https://b2.example/a.jpg?v=1&rotate=42')
  })

  it('leaves photos that are already in the browser alone', () => {
    expect(sourceForCanvas('data:image/png;base64,AAA', 42)).toBe('data:image/png;base64,AAA')
    expect(sourceForCanvas('blob:https://admin/1', 42)).toBe('blob:https://admin/1')
  })
})

describe('rotatedOutputType', () => {
  it('keeps PNGs as PNG so transparent logos stay transparent', () => {
    expect(rotatedOutputType('data:image/png;base64,AAA')).toBe('image/png')
    expect(rotatedOutputType('https://b2/logo.PNG?x=1')).toBe('image/png')
  })

  it('saves photos as WebP', () => {
    expect(rotatedOutputType('https://b2/rfr/riders/bill.webp')).toBe('image/webp')
    expect(rotatedOutputType('data:image/jpeg;base64,AAA')).toBe('image/webp')
  })
})

describe('rotatedFileName', () => {
  it('names the file after the original with the new extension', () => {
    expect(rotatedFileName('https://b2/rfr/riders/bill-marsh.webp', 'image/webp')).toBe('bill-marsh-rotated.webp')
    expect(rotatedFileName('data:image/png;base64,AAA', 'image/png')).toBe('photo-rotated.png')
  })
})
