// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MockedProvider } from '@apollo/client/testing/react'
import type { MockedResponse } from '@apollo/client/testing'
import { toast } from 'sonner'
import { SEND_APPLICATION_TO_TEAM } from '@/graphql/mutations/application-emails'
import { SendToTeamButton } from './send-to-team-button'

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

function renderButton(mocks: MockedResponse[]) {
  render(
    <MockedProvider mocks={mocks}>
      <SendToTeamButton applicationId="app-1" applicantName="Peter Schulert" />
    </MockedProvider>
  )
  fireEvent.click(screen.getByRole('button', { name: 'Send to team' }))
}

const sendMock = (variables: Record<string, unknown>, sentTo: string[]): MockedResponse => ({
  request: { query: SEND_APPLICATION_TO_TEAM, variables },
  result: { data: { sendApplicationToTeam: { __typename: 'SendApplicationResult', sentTo } } },
})

describe('SendToTeamButton', () => {
  test('sends the application to several colleagues with a note', async () => {
    const sentTo = ['bat@example.com', 'sara@example.org']
    renderButton([sendMock({ applicationId: 'app-1', to: sentTo, note: 'Please call him' }, sentTo)])

    fireEvent.change(screen.getByLabelText('Email addresses'), { target: { value: 'Bat@Example.com, sara@example.org' } })
    fireEvent.change(screen.getByLabelText('Note (optional)'), { target: { value: '  Please call him ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send' }))

    await waitFor(() => expect(toast.success).toHaveBeenCalledWith('Application sent to bat@example.com, sara@example.org'))
  })

  test('says which typed address is wrong and sends nothing', async () => {
    renderButton([])

    fireEvent.change(screen.getByLabelText('Email addresses'), { target: { value: 'bat@example.com, sara' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send' }))

    expect((await screen.findByRole('alert')).textContent).toBe('Not an email address: sara')
    expect(toast.success).not.toHaveBeenCalled()
  })

  test('needs at least one address', async () => {
    renderButton([])
    fireEvent.click(screen.getByRole('button', { name: 'Send' }))
    expect((await screen.findByRole('alert')).textContent).toBe('Add at least one email address.')
  })

  test('shows the server message when sending fails', async () => {
    renderButton([
      {
        request: { query: SEND_APPLICATION_TO_TEAM, variables: { applicationId: 'app-1', to: ['a@b.co'], note: null } },
        error: new Error('The email could not be sent. Please try again.'),
      },
    ])
    fireEvent.change(screen.getByLabelText('Email addresses'), { target: { value: 'a@b.co' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send' }))

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('The email could not be sent. Please try again.'))
  })
})
