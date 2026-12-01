import { Suspense } from 'react'
import { NewsHeader, NewsStats, NewsDataTable } from '@/features/news'
import { NewsTableSkeleton } from '@/features/news/components/news-data-table'

export default function NewsPage() {
  return (
    <div className='space-y-6'>
      <NewsHeader />

      <NewsStats />

      {/* useSearchParams needs a Suspense boundary. */}
      <Suspense fallback={<NewsTableSkeleton />}>
        <NewsDataTable />
      </Suspense>
    </div>
  )
}
