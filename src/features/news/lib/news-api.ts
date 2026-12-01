import { gql } from '@apollo/client'
import type { NewsArticle, PaginatedResponse, NewsStats } from '../types'

/** The API has no total count, so the list fetches up to this many articles and pages them here. */
export const ARTICLE_FETCH_LIMIT = 1000

export const GET_NEWS_ARTICLES = gql`
  query GetNewsArticles(
    $language: String
    $status: String
    $priority: String
    $categoryId: ID
    $limit: Int
    $offset: Int
  ) {
    getNewsArticles(
      language: $language
      status: $status
      priority: $priority
      categoryId: $categoryId
      limit: $limit
      offset: $offset
    ) {
      id
      slug
      title
      byline
      featuredImage
      status
      priority
      isBreaking
      isFeatured
      publishedAt
      scheduledAt
      category {
        id
        name
        slug
        color
      }
      createdAt
      updatedAt
    }
  }
`

export interface RawNewsArticle {
  id: string
  slug: string
  title: string
  byline?: string | null
  featuredImage?: string | null
  status: string
  priority: string
  isBreaking?: boolean
  isFeatured?: boolean
  publishedAt?: string | null
  scheduledAt?: string | null
  category?: {
    id: string
    name: string
    slug: string
    color?: string | null
  } | null
  createdAt: string
  updatedAt: string
}

export function mapArticle(raw: RawNewsArticle): NewsArticle {
  return {
    id: raw.id,
    slug: raw.slug,
    title: raw.title ?? '',
    byline: raw.byline,
    status: (raw.status?.toLowerCase() ?? 'draft') as NewsArticle['status'],
    priority: (raw.priority?.toLowerCase() ?? 'normal') as NewsArticle['priority'],
    isBreaking: raw.isBreaking ?? false,
    isFeatured: raw.isFeatured ?? false,
    featured: raw.isFeatured ?? false,
    views: 0,
    publishedAt: raw.publishedAt ?? null,
    scheduledAt: raw.scheduledAt,
    featuredImage: raw.featuredImage ?? null,
    category: raw.category ?? null,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  }
}

/** The backend enums (ContentStatus, NewsPriority) are uppercase, so filters sent to it must be too. */
export function toEnumFilter(value: string | string[] | null | undefined): string | undefined {
  const first = Array.isArray(value) ? value[0] : value
  return first ? first.toUpperCase() : undefined
}

/** Applies the text search, then returns one page of the matching articles. */
export function searchAndPaginate(
  raw: RawNewsArticle[],
  page: number,
  pageSize: number,
  search?: string
): PaginatedResponse<NewsArticle> {
  let articles = raw.map(mapArticle)

  if (search) {
    const q = search.toLowerCase()
    articles = articles.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        (a.category?.name ?? '').toLowerCase().includes(q) ||
        (a.byline ?? '').toLowerCase().includes(q)
    )
  }

  const offset = (page - 1) * pageSize
  return {
    data: articles.slice(offset, offset + pageSize),
    totalItems: articles.length,
    currentPage: page,
    pageSize,
    totalPages: Math.ceil(articles.length / pageSize),
  }
}

export function computeNewsStats(articles: RawNewsArticle[]): NewsStats {
  return {
    total: articles.length,
    published: articles.filter((a) => a.status?.toLowerCase() === 'published').length,
    breaking: articles.filter((a) => a.isBreaking || a.priority?.toLowerCase() === 'breaking').length,
    featured: articles.filter((a) => a.isFeatured).length,
    drafts: articles.filter((a) => a.status?.toLowerCase() === 'draft').length,
    scheduled: articles.filter((a) => a.status?.toLowerCase() === 'scheduled').length,
  }
}
