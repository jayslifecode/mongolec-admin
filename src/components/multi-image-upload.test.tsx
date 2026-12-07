// @vitest-environment jsdom
import { createRef } from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MultiImageUpload, type MultiImageUploadRef } from './multi-image-upload'

const upload = vi.fn(async (file: File) => `https://b2/uploads/${file.name}`)

vi.mock('@/hooks/use-presigned-upload', () => ({ usePresignedUpload: () => upload }))
vi.mock('sonner', () => ({ toast: { error: vi.fn() } }))
// next/image needs the Next runtime; a plain <img> is enough to see what is shown.
vi.mock('next/image', () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}))

afterEach(() => {
  cleanup()
  upload.mockClear()
})

const SAVED = ['https://b2/rfr/rallies/mongolia-2027/2.webp', 'https://b2/rfr/rallies/mongolia-2027/3.webp']

function renderGallery(initialUrls = SAVED) {
  const ref = createRef<MultiImageUploadRef>()
  render(<MultiImageUpload ref={ref} initialUrls={initialUrls} />)
  return ref
}

function photoSources(): string[] {
  return screen.getAllByRole('img').map((img) => img.getAttribute('src') ?? '')
}

describe('MultiImageUpload (rally gallery editor)', () => {
  test('shows the saved gallery and saves it unchanged without uploading anything', async () => {
    const ref = renderGallery()
    expect(photoSources()).toEqual(SAVED)

    const urls = await act(() => ref.current!.uploadImages())

    expect(urls).toEqual(SAVED)
    expect(upload).not.toHaveBeenCalled()
  })

  test('puts photos in a new order and drops removed ones', async () => {
    const ref = renderGallery([...SAVED, 'https://b2/4.webp'])

    fireEvent.click(screen.getByRole('button', { name: 'Move photo 3 earlier' }))
    fireEvent.click(screen.getByRole('button', { name: 'Remove photo 1' }))

    expect(await act(() => ref.current!.uploadImages())).toEqual(['https://b2/4.webp', SAVED[1]])
  })

  test('uploads added photos on save, after the saved ones', async () => {
    const ref = renderGallery()
    const input = document.querySelector('input[type="file"]') as HTMLInputElement
    const files = [new File(['a'], 'camp.jpg', { type: 'image/jpeg' }), new File(['b'], 'rangers.png', { type: 'image/png' })]

    await act(async () => {
      fireEvent.change(input, { target: { files } })
    })
    expect(await screen.findAllByText('Not saved yet')).toHaveLength(2)

    const urls = await act(() => ref.current!.uploadImages())

    expect(upload).toHaveBeenCalledTimes(2)
    expect(urls).toEqual([...SAVED, 'https://b2/uploads/camp.jpg', 'https://b2/uploads/rangers.png'])
    expect(screen.queryByText('Not saved yet')).toBeNull()
  })

  test('skips files that are not JPG, PNG or WebP', async () => {
    const ref = renderGallery([])
    const input = document.querySelector('input[type="file"]') as HTMLInputElement

    await act(async () => {
      fireEvent.change(input, { target: { files: [new File(['h'], 'IMG_1.heic', { type: 'image/heic' })] } })
    })

    expect(await act(() => ref.current!.uploadImages())).toEqual([])
  })
})

describe('MultiImageUpload busy signal', () => {
  test('tells the form it is busy while new photos are being read, then not busy', async () => {
    const onBusyChange = vi.fn()
    render(<MultiImageUpload initialUrls={[]} onBusyChange={onBusyChange} />)
    const input = document.querySelector('input[type="file"]') as HTMLInputElement

    await act(async () => {
      fireEvent.change(input, { target: { files: [new File(['a'], 'camp.jpg', { type: 'image/jpeg' })] } })
    })
    await screen.findByText('Not saved yet')

    expect(onBusyChange).toHaveBeenCalledWith(true)
    expect(onBusyChange).toHaveBeenLastCalledWith(false)
  })
})
