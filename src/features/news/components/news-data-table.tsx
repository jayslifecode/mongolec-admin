'use client'

import { useMemo } from 'react'
import { useSearchParams } from 'next/navigation'
import { useQuery } from '@apollo/client/react'
import { Skeleton } from '@/components/ui/skeleton'
import { QueryErrorState } from '@/components/query-error-state'
import {
  ARTICLE_FETCH_LIMIT,
  GET_NEWS_ARTICLES,
  searchAndPaginate,
  toEnumFilter,
  type RawNewsArticle,
} from '../lib/news-api'
import { NewsDataTableClient } from './news-data-table-client'

const DEFAULT_PAGE_SIZE = 10

export function NewsTableSkeleton() {
  return (
    <div className='rounded-md border' role='status' aria-label='Loading articles'>
      <div className='p-4 border-b'>
        <Skeleton className='h-8 w-64' />
      </div>
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className='flex items-center gap-4 px-4 py-3 border-b last:border-0'>
          <Skeleton className='h-5 w-2/5' />
          <Skeleton className='h-5 w-16' />
          <Skeleton className='h-5 w-20' />
          <Skeleton className='h-5 w-24' />
        </div>
      ))}
    </div>
  )
}

export function NewsDataTable() {
  const searchParams = useSearchParams()
  const page = Math.max(1, Number(searchParams.get('page')) || 1)
  const pageSize = Math.max(1, Number(searchParams.get('pageSize')) || DEFAULT_PAGE_SIZE)
  const search = searchParams.get('search') ?? ''
  const status = toEnumFilter(searchParams.get('status'))
  const priority = toEnumFilter(searchParams.get('priority'))

  const { data, loading, error, refetch } = useQuery<{ getNewsArticles: RawNewsArticle[] }>(GET_NEWS_ARTICLES, {
    variables: { language: 'en', status, priority, limit: ARTICLE_FETCH_LIMIT, offset: 0 },
    fetchPolicy: 'cache-and-network',
  })

  // The API has no total count, so search and paging happen here.
  const result = useMemo(
    () => searchAndPaginate(data?.getNewsArticles ?? [], page, pageSize, search),
    [data, page, pageSize, search]
  )

  if (loading && !data) return <NewsTableSkeleton />

  if (error && !data) {
    return <QueryErrorState title="Couldn't load articles" message={error.message} onRetry={() => void refetch()} />
  }

  return (
    <NewsDataTableClient
      articles={result.data}
      totalItems={result.totalItems}
      currentPage={page}
      pageSize={pageSize}
      search={search}
    />
  )
}
