// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { toast } from 'sonner'
import { SingleImageUpload } from './single-image-upload'

const upload = vi.fn<(file: File) => Promise<string>>()

vi.mock('@/hooks/use-presigned-upload', () => ({ usePresignedUpload: () => upload }))
vi.mock('sonner', () => ({ toast: { error: vi.fn() } }))
vi.mock('next/image', () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}))

afterEach(() => {
  cleanup()
  upload.mockReset()
  vi.mocked(toast.error).mockClear()
})

const SAVED = 'https://b2/rfr/riders/bill-marsh.webp'

async function pickPhoto() {
  const input = document.querySelector('input[type="file"]') as HTMLInputElement
  await act(async () => {
    fireEvent.change(input, { target: { files: [new File(['x'], 'new.jpg', { type: 'image/jpeg' })] } })
  })
}

describe('SingleImageUpload with autoUpload (rider and team photos)', () => {
  test('a photo that fails to upload is not left on screen in place of the saved one', async () => {
    upload.mockRejectedValue(new Error('Upload failed with status: 500'))
    const onUpload = vi.fn()
    render(<SingleImageUpload initialUrl={SAVED} autoUpload onUpload={onUpload} />)

    await pickPhoto()
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Upload failed with status: 500'))
    await act(async () => {})

    expect(screen.getByRole('img').getAttribute('src')).toBe(SAVED)
    expect(onUpload).not.toHaveBeenCalled()
  })

  test('an uploaded photo is handed to the form', async () => {
    upload.mockResolvedValue('https://b2/uploads/new.jpg')
    const onUpload = vi.fn()
    render(<SingleImageUpload initialUrl={SAVED} autoUpload onUpload={onUpload} />)

    await pickPhoto()

    await waitFor(() => expect(onUpload).toHaveBeenCalledWith('https://b2/uploads/new.jpg'))
  })

  test('offers a Rotate button for a photo', () => {
    render(<SingleImageUpload initialUrl={SAVED} autoUpload onUpload={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Rotate' })).toBeTruthy()
  })
})
