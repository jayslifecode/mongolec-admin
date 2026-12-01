// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MockedProvider } from '@apollo/client/testing/react'
import type { MockedResponse } from '@apollo/client/testing'
import { ARTICLE_FETCH_LIMIT, GET_NEWS_ARTICLES } from '../lib/news-api'
import { NewsDataTable } from './news-data-table'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  usePathname: () => '/news',
  useSearchParams: () => new URLSearchParams(),
}))

const variables = { language: 'en', status: undefined, priority: undefined, limit: ARTICLE_FETCH_LIMIT, offset: 0 }

const article = {
  __typename: 'NewsArticle',
  id: 'a1',
  slug: 'park-opens',
  title: 'Park opens to riders',
  byline: 'Staff',
  featuredImage: null,
  status: 'PUBLISHED',
  priority: 'NORMAL',
  isBreaking: false,
  isFeatured: false,
  publishedAt: '2026-02-01T00:00:00.000Z',
  scheduledAt: null,
  category: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}

function renderTable(mocks: MockedResponse[]) {
  return render(
    <MockedProvider mocks={mocks}>
      <NewsDataTable />
    </MockedProvider>
  )
}

afterEach(cleanup)

describe('NewsDataTable', () => {
  test('shows the articles returned by the query', async () => {
    renderTable([{ request: { query: GET_NEWS_ARTICLES, variables }, result: { data: { getNewsArticles: [article] } } }])

    expect(screen.getByRole('status', { name: 'Loading articles' })).toBeTruthy()
    expect(await screen.findByText('Park opens to riders')).toBeTruthy()
  })

  test('shows the error state when the query fails', async () => {
    renderTable([{ request: { query: GET_NEWS_ARTICLES, variables }, error: new Error('Network down') }])

    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain("Couldn't load articles")
    expect(alert.textContent).toContain('Network down')
  })
})
