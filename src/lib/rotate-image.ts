/**
 * Turning a photo that shows sideways or upside down (feedback 2026-12-07: some rider photos).
 * The browser draws the photo the way it is displayed (phone rotation flags applied), turns it on a
 * canvas and hands back a new file, which the form uploads like any other photo.
 */
export type QuarterTurns = 1 | 2 | 3

const MAX_ROTATED_BYTES = 10 * 1024 * 1024
const WEBP_QUALITY = 0.9

export function rotatedSize(width: number, height: number, turns: QuarterTurns): { width: number; height: number } {
  return turns === 2 ? { width, height } : { width: height, height: width }
}

const isInBrowser = (src: string) => src.startsWith('data:') || src.startsWith('blob:')

/**
 * A stored photo gets a cache-busting parameter: a copy the browser already fetched for an <img>
 * (without CORS) would otherwise "taint" the canvas and the rotated photo could not be saved.
 */
export function sourceForCanvas(src: string, now: number = Date.now()): string {
  if (isInBrowser(src)) return src
  return `${src}${src.includes('?') ? '&' : '?'}rotate=${now}`
}

function isPng(src: string): boolean {
  if (src.startsWith('data:')) return src.startsWith('data:image/png')
  return /\.png$/i.test(src.split(/[?#]/)[0])
}

/** PNGs stay PNG (logos keep their transparency); photos become WebP. */
export function rotatedOutputType(src: string): 'image/png' | 'image/webp' {
  return isPng(src) ? 'image/png' : 'image/webp'
}

const EXTENSION: Record<string, string> = { 'image/png': 'png', 'image/webp': 'webp', 'image/jpeg': 'jpg' }

export function rotatedFileName(src: string, type: string): string {
  const base = isInBrowser(src) ? 'photo' : (src.split(/[?#]/)[0].split('/').pop() ?? '').replace(/\.[^.]+$/, '') || 'photo'
  return `${base}-rotated.${EXTENSION[type] ?? 'png'}`
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('The photo could not be loaded for rotating.'))
    image.src = src
  })
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('The rotated photo could not be created.'))), type, WEBP_QUALITY)
  })
}

/** The photo at `src` turned clockwise by `turns` quarter turns, as a new file ready to upload. */
export async function rotateImage(src: string, turns: QuarterTurns = 1): Promise<File> {
  const image = await loadImage(sourceForCanvas(src))
  const { naturalWidth: width, naturalHeight: height } = image
  const size = rotatedSize(width, height, turns)
  const canvas = document.createElement('canvas')
  canvas.width = size.width
  canvas.height = size.height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('This browser cannot rotate photos.')
  context.translate(size.width / 2, size.height / 2)
  context.rotate((turns * Math.PI) / 2)
  context.drawImage(image, -width / 2, -height / 2)
  const blob = await canvasToBlob(canvas, rotatedOutputType(src))
  if (blob.size > MAX_ROTATED_BYTES) throw new Error('The rotated photo is larger than 10MB.')
  return new File([blob], rotatedFileName(src, blob.type), { type: blob.type })
}

/** A data URL of `file`, for showing a photo that is not uploaded yet. */
export function readAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => (typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('The photo could not be read.')))
    reader.readAsDataURL(file)
  })
}
