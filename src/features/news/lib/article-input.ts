export interface NewsArticleFormData {
  title_en: string
  title_mn: string
  slug: string
  excerpt_en: string
  excerpt_mn: string
  subtitle_en: string
  subtitle_mn: string
  featuredImage: string
  socialImage: string
  categoryId: string
  location_en: string
  location_mn: string
  source: string
  byline_en: string
  byline_mn: string
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT' | 'BREAKING'
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED' | 'SCHEDULED'
  isBreaking: boolean
  isFeatured: boolean
  metaTitle_en: string
  metaTitle_mn: string
  metaDescription_en: string
  metaDescription_mn: string
  keywords_en: string
  keywords_mn: string
  publishedAt: string
  scheduledAt: string
}

/** Builds the create/update mutation input. The backend enums (ContentStatus, NewsPriority) are uppercase. */
export function buildArticleInput(data: NewsArticleFormData, blocks: { en: unknown; mn: unknown }) {
  return {
    title: { en: data.title_en.trim(), mn: data.title_mn.trim() },
    slug: data.slug.trim(),
    excerpt: { en: data.excerpt_en, mn: data.excerpt_mn },
    subtitle: { en: data.subtitle_en, mn: data.subtitle_mn },
    byline: { en: data.byline_en, mn: data.byline_mn },
    blocks,
    featuredImage: data.featuredImage.trim() || undefined,
    socialImage: data.socialImage.trim() || undefined,
    categoryId: data.categoryId || undefined,
    location: { en: data.location_en, mn: data.location_mn },
    source: data.source || undefined,
    priority: data.priority.toUpperCase(),
    status: data.status.toUpperCase(),
    isBreaking: data.isBreaking,
    isFeatured: data.isFeatured,
    metaTitle: { en: data.metaTitle_en, mn: data.metaTitle_mn },
    metaDescription: { en: data.metaDescription_en, mn: data.metaDescription_mn },
    keywords: {
      en: data.keywords_en.split(',').map((k) => k.trim()).filter(Boolean),
      mn: data.keywords_mn.split(',').map((k) => k.trim()).filter(Boolean),
    },
    publishedAt: data.publishedAt || undefined,
    scheduledAt: data.scheduledAt || undefined,
  }
}
