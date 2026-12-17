// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MockedProvider } from '@apollo/client/testing/react'
import type { MockedResponse } from '@apollo/client/testing'
import { toast } from 'sonner'
import { ADD_APPLICATION_MANUALLY } from '@/graphql/mutations/applications'
import { AddApplicationButton } from './add-application-button'

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn(), warning: vi.fn() } }))

// jsdom has no ResizeObserver; the Radix checkbox measures itself with one.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

const RALLIES = [{ id: 'ro27', label: 'Romania 2027' }]
const INPUT = {
  rallyId: 'ro27',
  firstName: 'Bill',
  lastName: 'Marsh',
  email: 'bill@example.com',
  phone: null,
  country: null,
  approve: true,
}

const addMock = (data: typeof INPUT, acceptanceEmailSent: boolean): MockedResponse => ({
  request: { query: ADD_APPLICATION_MANUALLY, variables: { data } },
  result: {
    data: {
      addApplicationManually: {
        __typename: 'ManualApplicationResult',
        acceptanceEmailSent,
        application: { __typename: 'RallyApplication', id: 'app-new', status: data.approve ? 'APPROVED' : 'PENDING' },
      },
    },
  },
})

function renderButton(mocks: MockedResponse[], onAdded = vi.fn()) {
  render(
    <MockedProvider mocks={mocks}>
      <AddApplicationButton rallies={RALLIES} defaultRallyId="ro27" onAdded={onAdded} />
    </MockedProvider>
  )
  fireEvent.click(screen.getByRole('button', { name: 'Add application' }))
  return onAdded
}

function fillPerson() {
  fireEvent.change(screen.getByLabelText('First name'), { target: { value: 'Bill' } })
  fireEvent.change(screen.getByLabelText('Last name'), { target: { value: 'Marsh' } })
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'Bill@Example.com' } })
}

describe('AddApplicationButton', () => {
  test('adds a former rider, approves them and says the acceptance letter was emailed', async () => {
    const onAdded = renderButton([addMock(INPUT, true)])
    fillPerson()
    expect((screen.getByRole('checkbox', { name: /Approve now/ }) as HTMLButtonElement).getAttribute('data-state')).toBe('checked')
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    await waitFor(() => expect(toast.success).toHaveBeenCalledWith('Bill Marsh added and approved. The acceptance letter link was emailed.'))
    expect(onAdded).toHaveBeenCalled()
  })

  test('adds as pending when approve is unticked', async () => {
    renderButton([addMock({ ...INPUT, approve: false }, false)])
    fillPerson()
    fireEvent.click(screen.getByRole('checkbox', { name: /Approve now/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    await waitFor(() => expect(toast.success).toHaveBeenCalledWith('Bill Marsh added as Pending.'))
  })

  test('warns when the rider was approved but the email did not go out', async () => {
    renderButton([addMock(INPUT, false)])
    fillPerson()
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    await waitFor(() =>
      expect(toast.warning).toHaveBeenCalledWith(
        'Bill Marsh added and approved, but the email could not be sent. Open the application and use "Resend acceptance email".'
      )
    )
  })

  test('lists what is missing and sends nothing', async () => {
    renderButton([])
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'bill' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain('Add the first name.')
    expect(alert.textContent).toContain('Not an email address: bill')
    expect(toast.success).not.toHaveBeenCalled()
  })

  test('shows the server message, e.g. a rider who already has an application', async () => {
    renderButton([
      {
        request: { query: ADD_APPLICATION_MANUALLY, variables: { data: INPUT } },
        error: new Error('bill@example.com already has an application for Romania 2027.'),
      },
    ])
    fillPerson()
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('bill@example.com already has an application for Romania 2027.'))
  })
})
