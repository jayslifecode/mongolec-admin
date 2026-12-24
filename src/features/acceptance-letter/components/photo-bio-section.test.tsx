// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { AcceptanceLetterTemplate } from '../lib/types'
import { PhotoBioSection } from './letter-sections'
import { RenderedLetter } from './rendered-letter'

afterEach(cleanup)

const LETTER: AcceptanceLetterTemplate = {
  version: 1,
  letter: { title: 'Acceptance Letter', paragraphs: ['Dear Jane,'], signOff: 'The Team' },
  commitment: { intro: 'Intro', items: ['One'], payment: ['Pay'], agreement: 'I agree' },
  liability: { documentUrl: '/documents/release.pdf', agreementBefore: 'I read the', linkText: 'agreement', agreementAfter: '.' },
  photoBio: { intro: 'Photo', required: false },
  details: {
    shippingAddress: { enabled: false, label: 'Address' },
    tshirtSize: { enabled: false, label: 'T-shirt', options: [] },
    dietaryRestrictions: { enabled: false, label: 'Diet', placeholder: '' },
    roomingPreference: { enabled: false, label: 'Rooming', options: [] },
    roommatePreference: { enabled: false, label: 'Roommate' },
    passport: { enabled: false, label: 'Passport' },
    questions: { enabled: false, label: 'Questions' },
  },
  customQuestions: [],
}

describe('Step 3 photo and bio switch (feedback 2026-12-17)', () => {
  test('the team can make the photo and bio required', () => {
    const onChange = vi.fn()
    render(<PhotoBioSection value={{ intro: 'Photo', required: false }} onChange={onChange} />)

    const toggle = screen.getByRole('switch', { name: 'Riders must add a photo and bio' })
    expect(toggle.getAttribute('aria-checked')).toBe('false')
    fireEvent.click(toggle)

    expect(onChange).toHaveBeenCalledWith({ intro: 'Photo', required: true })
  })

  test('the preview shows whether riders must add them', () => {
    const { rerender } = render(<RenderedLetter letter={LETTER} />)
    screen.getByText('Your photo (optional)')
    screen.getByText('Your bio (optional)')

    rerender(<RenderedLetter letter={{ ...LETTER, photoBio: { intro: 'Photo', required: true } }} />)
    screen.getByText('Your photo')
    expect(screen.queryByText('Your photo (optional)')).toBeNull()
  })
})
