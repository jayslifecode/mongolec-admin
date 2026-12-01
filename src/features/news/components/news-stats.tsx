'use client'

import { useQuery } from '@apollo/client/react'
import { ARTICLE_FETCH_LIMIT, GET_NEWS_ARTICLES, computeNewsStats, type RawNewsArticle } from '../lib/news-api'
import { StatBar } from '@/components/admin'
import { QueryErrorState } from '@/components/query-error-state'

const STAT_LABELS = ['Total Articles', 'Published', 'Breaking', 'Featured', 'Drafts', 'Scheduled'] as const

export function NewsStats() {
  const { data, loading, error, refetch } = useQuery<{ getNewsArticles: RawNewsArticle[] }>(GET_NEWS_ARTICLES, {
    variables: { language: 'en', limit: ARTICLE_FETCH_LIMIT, offset: 0 },
    fetchPolicy: 'cache-and-network',
  })

  if (error && !data) {
    return (
      <QueryErrorState
        title="Couldn't load article totals"
        message={error.message}
        onRetry={() => void refetch()}
      />
    )
  }

  const s = computeNewsStats(data?.getNewsArticles ?? [])
  const values = [s.total, s.published, s.breaking, s.featured, s.drafts, s.scheduled]
  return (
    <StatBar
      loading={loading && !data}
      stats={STAT_LABELS.map((label, i) => ({ label, value: values[i] }))}
    />
  )
}
