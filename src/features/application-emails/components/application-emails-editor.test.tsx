// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MockedProvider } from '@apollo/client/testing/react'
import type { MockedResponse } from '@apollo/client/testing'
import { toast } from 'sonner'
import { UPDATE_APPLICATION_EMAIL_SETTINGS } from '@/graphql/mutations/application-emails'
import type { ApplicationEmailSettings, ApplicationEmailSettingsResult } from '../lib/types'
import { ApplicationEmailsEditor } from './application-emails-editor'

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

const SETTINGS: ApplicationEmailSettings = {
  version: 1,
  alertRecipients: [],
  applicationReceived: {
    subject: 'Your application for {rally} has been received',
    heading: 'Thanks for applying, {first_name}!',
    paragraphs: ["We've received your application for {rally}."],
    signOff: 'The team',
  },
  acceptanceInvite: {
    subject: "You're selected for {rally}",
    heading: 'Congratulations, {first_name}!',
    paragraphs: ['Please fill in your letter.'],
    buttonLabel: 'Complete your acceptance letter',
    signOff: 'The team',
  },
}

const RESULT: ApplicationEmailSettingsResult = {
  settings: SETTINGS,
  defaults: SETTINGS,
  isDefault: true,
  updatedAt: null,
  fallbackRecipient: 'info@mongolec.org',
}

function renderEditor(mocks: MockedResponse[] = []) {
  render(
    <MockedProvider mocks={mocks}>
      <ApplicationEmailsEditor initial={RESULT} />
    </MockedProvider>
  )
}

describe('ApplicationEmailsEditor', () => {
  test('says where alerts go while no address is set', () => {
    renderEditor()
    expect(screen.getByText('No addresses yet, so alerts go to info@mongolec.org.')).toBeTruthy()
  })

  test('explains how to put a link in an email', () => {
    renderEditor()
    expect(screen.getAllByText(/paste the web address/)).toHaveLength(2)
    expect(screen.getAllByText('[Payment page](https://…)')).toHaveLength(2)
  })

  test('saves the alert addresses cleaned up', async () => {
    const saved = { ...SETTINGS, alertRecipients: ['manager@example.com'] }
    renderEditor([
      {
        request: { query: UPDATE_APPLICATION_EMAIL_SETTINGS, variables: { settings: saved } },
        result: {
          data: {
            updateApplicationEmailSettings: {
              __typename: 'ApplicationEmailSettingsResult',
              ...RESULT,
              settings: saved,
              isDefault: false,
              updatedAt: '2026-12-07T10:00:00.000Z',
            },
          },
        },
      },
    ])

    fireEvent.click(screen.getByRole('button', { name: 'Add address' }))
    fireEvent.change(screen.getByLabelText('Address 1'), { target: { value: ' Manager@Example.com ' } })
    expect(screen.getByText('You have unsaved changes.')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() => expect(toast.success).toHaveBeenCalledWith('Application emails saved'))
    expect(screen.queryByText('You have unsaved changes.')).toBeNull()
  })

  test('lists problems and does not save them', async () => {
    renderEditor()

    fireEvent.click(screen.getByRole('button', { name: 'Add address' }))
    fireEvent.change(screen.getByLabelText('Address 1'), { target: { value: 'manager' } })
    fireEvent.change(screen.getByLabelText('Heading', { selector: '#applicationReceived-heading' }), {
      target: { value: 'Hi {nickname}' },
    })

    expect(screen.getByText('"manager" is not an email address.')).toBeTruthy()
    expect(screen.getByText('Application received email heading uses {nickname}. You can use {first_name}, {last_name}, {rally}.')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(toast.error).toHaveBeenCalledWith('"manager" is not an email address.')
  })
})
