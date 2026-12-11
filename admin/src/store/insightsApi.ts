// src/store/insightsApi.ts
import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithAuth } from './baseQuery'
import type { Localized, LocalizedMedia } from './bannerApi'

/* ---------- Constants (same values as the backend) ---------- */

export const INSIGHT_SLOTS = ['none', 'featured', 'small'] as const
export type InsightSlot = (typeof INSIGHT_SLOTS)[number]

export const INSIGHT_TONES = ['navy', 'slate-dark', 'slate', 'blue'] as const
export type InsightTone = (typeof INSIGHT_TONES)[number]

export const SOCIAL_PLATFORMS = ['instagram', 'facebook', 'linkedin', 'youtube', 'x', 'tiktok'] as const
export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number]

export type InsightStatus = 'draft' | 'published'

export const MAX_PARAGRAPHS = 30
export const MAX_TAGS = 12
export const MAX_RELATED = 8
export const MAX_SMALL_CARDS = 2

/* ---------- Shared shapes ---------- */

export interface Link {
  label: Localized
  href: Localized
}

export interface SectionHeading {
  label: Localized
  title: Localized
  description: Localized
}

export interface PageBannerText {
  eyebrow: Localized
  title: Localized
  accent: Localized
  description: Localized
  homeLabel: Localized
}

export interface SeoText {
  metaTitle: Localized
  metaDescription: Localized
  ogTitle: Localized
  ogDescription: Localized
}

/* ---------- Site content: banners, headings and labels ---------- */

export interface InsightsHomeText extends SectionHeading {
  viewAllButton: Link
  listCount: number
}

export interface ListingBannerText extends PageBannerText {
  currentLabel: Localized
}

export interface SocialStripText {
  enabled: boolean
  platform: SocialPlatform
  text: Localized
  postedAt: string // ISO date
  href: string
}

export interface PromoText {
  enabled: boolean
  title: Localized
  imageAlt: Localized
  href: Localized
}

export interface AllPostsText {
  label: Localized
  title: Localized
  pageSize: number
  emptyMessage: Localized
}

export interface ListingText {
  banner: ListingBannerText
  highlights: SectionHeading
  social: SocialStripText
  promo: PromoText
  allPosts: AllPostsText
  seo: SeoText
}

export interface DetailBannerText extends PageBannerText {
  insightsLabel: Localized
  currentLabel: Localized
}

export interface SidebarCtaText {
  enabled: boolean
  badge: Localized
  title: Localized
  text: Localized
  button: Link
}

export interface DetailText {
  banner: DetailBannerText
  heading: SectionHeading
  sidebarCta: SidebarCtaText
  sidebarCount: number
  seoSuffix: Localized
}

export interface InsightsLabels {
  readTime: Localized // must contain {minutes}
  tagsLabel: Localized
  writtenByLabel: Localized
  backToAllLabel: Localized
  otherBlogsTitle: Localized
  viewAllLabel: Localized
  readMoreLabel: Localized
}

/** Text of the site content. The first save needs all four sections; later saves can send only some. */
export interface InsightsContentText {
  home: InsightsHomeText
  listing: ListingText
  detail: DetailText
  labels: InsightsLabels
}

/** Site content as returned by the API (text plus the uploaded images). */
export interface InsightsContent {
  _id: string
  home: InsightsHomeText
  listing: Omit<ListingText, 'banner' | 'promo' | 'seo'> & {
    banner: ListingBannerText & { image: LocalizedMedia }
    promo: PromoText & { image: LocalizedMedia }
    seo: SeoText & { ogImage: LocalizedMedia }
  }
  detail: Omit<DetailText, 'banner' | 'sidebarCta'> & {
    banner: DetailBannerText & { image: LocalizedMedia }
    sidebarCta: SidebarCtaText & { image: LocalizedMedia }
  }
  labels: InsightsLabels
  createdAt: string
  updatedAt: string
}

/** Multer field names of PATCH /insights/content */
export interface InsightsContentFiles {
  listingBannerImageEn?: File
  listingBannerImageAr?: File
  promoImageEn?: File
  promoImageAr?: File
  listingSeoImageEn?: File
  listingSeoImageAr?: File
  detailBannerImageEn?: File
  detailBannerImageAr?: File
  sidebarCtaImageEn?: File
  sidebarCtaImageAr?: File
}

/* ---------- Categories ---------- */

export interface InsightCategory {
  _id: string
  name: Localized
  slug: Localized
  order: number
  active: boolean
  createdAt: string
  updatedAt: string
}

export interface CategoryText {
  name: Localized
  slug?: Localized // generated from the name when empty
  order?: number
  active?: boolean
}

/** What the API puts in `category` when it is populated */
export interface InsightCategoryRef {
  _id: string
  name: Localized
  slug: Localized
}

/* ---------- Insights (articles) ---------- */

export interface InsightAuthorText {
  name: Localized
  role: Localized
  bio: Localized
}

export interface InsightQuote {
  text: Localized // leave empty to hide the dark quote block
  by: Localized
}

export interface InsightBody {
  lead: Localized
  quote: InsightQuote
  paragraphs: Localized[]
}

export interface InsightPlacement {
  slot: InsightSlot
  tone: InsightTone
  slotOrder: number
  showOnHome: boolean
  homeFeatured: boolean
  homeOrder: number
}

/** Article as returned by the admin API. Dates arrive as ISO strings. */
export interface Insight {
  _id: string
  /** an id, or { _id, name, slug } in the admin list */
  category: string | InsightCategoryRef
  title: Localized
  slug: Localized
  summary: Localized
  body: InsightBody
  tags: Localized[]
  author: InsightAuthorText & { avatar: LocalizedMedia }

  cardImage: LocalizedMedia
  coverImage: LocalizedMedia
  coverAlt: Localized

  publishedAt: string
  readTimeMinutes: number
  status: InsightStatus
  order: number
  placement: InsightPlacement
  relatedInsights: string[]

  seo: SeoText & { ogImage: LocalizedMedia }

  createdAt: string
  updatedAt: string
}

/** Text part of an article (what the form edits). Images travel as files. */
export interface InsightText {
  category: string
  title: Localized
  slug?: Localized // generated from the title when empty
  summary: Localized
  body: InsightBody
  tags?: Localized[]
  author?: InsightAuthorText
  coverAlt?: Localized
  publishedAt?: string
  readTimeMinutes?: number
  status?: InsightStatus
  order?: number
  placement?: InsightPlacement
  relatedInsights?: string[]
  seo?: SeoText
}

/** Multer field names accepted by POST / PATCH /insights */
export interface InsightFiles {
  cardImageEn?: File
  cardImageAr?: File
  coverImageEn?: File
  coverImageAr?: File
  authorAvatarEn?: File
  authorAvatarAr?: File
  seoImageEn?: File
  seoImageAr?: File
}

/* ---------- Helpers ---------- */

/** The category id of an article, whether `category` is populated or not. */
export const categoryIdOf = (insight: Pick<Insight, 'category'>): string =>
  typeof insight.category === 'string' ? insight.category : insight.category._id

// Text fields: objects/arrays are sent as JSON strings, files as multipart parts
const buildFormData = (data?: object, files?: object): FormData => {
  const fd = new FormData()

  if (data) {
    Object.entries(data).forEach(([key, value]) => {
      if (value === undefined || value === null) return
      fd.append(key, typeof value === 'object' ? JSON.stringify(value) : String(value))
    })
  }

  if (files) {
    Object.entries(files).forEach(([key, file]) => {
      if (file instanceof File) fd.append(key, file)
    })
  }

  return fd
}

/* ---------- API slice (the auth token is added by baseQueryWithAuth) ---------- */

export const insightsApi = createApi({
  reducerPath: 'insightsApi',

  baseQuery: baseQueryWithAuth,

  tagTypes: ['Insights', 'InsightCategories', 'InsightsContent'],

  endpoints: (builder) => ({
    /* ----- site content (banners, headings, labels) ----- */

    // null until it has been saved once
    getInsightsContent: builder.query<InsightsContent | null, void>({
      query: () => '/insights/content',
      transformResponse: (res: { data: InsightsContent | null }) => res.data,
      providesTags: ['InsightsContent'],
    }),

    updateInsightsContent: builder.mutation<InsightsContent, { data: Partial<InsightsContentText>; files?: InsightsContentFiles }>({
      query: ({ data, files }) => ({
        url: '/insights/content',
        method: 'PATCH',
        body: buildFormData(data, files),
      }),
      transformResponse: (res: { data: InsightsContent }) => res.data,
      invalidatesTags: ['InsightsContent'],
    }),

    /* ----- categories ----- */

    // all categories, including inactive ones
    getAdminInsightCategories: builder.query<InsightCategory[], void>({
      query: () => '/insights/admin/categories',
      transformResponse: (res: { data: InsightCategory[] }) => res.data,
      providesTags: ['InsightCategories'],
    }),

    createInsightCategory: builder.mutation<InsightCategory, CategoryText>({
      query: (body) => ({ url: '/insights/categories', method: 'POST', body }),
      transformResponse: (res: { data: InsightCategory }) => res.data,
      invalidatesTags: ['InsightCategories'],
    }),

    updateInsightCategory: builder.mutation<InsightCategory, { id: string; data: Partial<CategoryText> }>({
      query: ({ id, data }) => ({ url: `/insights/categories/${id}`, method: 'PATCH', body: data }),
      transformResponse: (res: { data: InsightCategory }) => res.data,
      // article lists show the category name, so they are refreshed too
      invalidatesTags: ['InsightCategories', { type: 'Insights', id: 'LIST' }],
    }),

    // fails with 409 while the category still has articles
    deleteInsightCategory: builder.mutation<{ message: string }, string>({
      query: (id) => ({ url: `/insights/categories/${id}`, method: 'DELETE' }),
      invalidatesTags: ['InsightCategories'],
    }),

    /* ----- articles ----- */

    // every article, including drafts. Pass 'draft' or 'published' to filter.
    getAdminInsights: builder.query<Insight[], InsightStatus | void>({
      query: (status) => ({
        url: '/insights/admin/list',
        params: status ? { status } : undefined,
      }),
      transformResponse: (res: { data: Insight[] }) => res.data,
      providesTags: (result) =>
        result
          ? [...result.map(({ _id }) => ({ type: 'Insights' as const, id: _id })), { type: 'Insights' as const, id: 'LIST' }]
          : [{ type: 'Insights' as const, id: 'LIST' }],
    }),

    getInsightById: builder.query<Insight, string>({
      query: (id) => `/insights/admin/${id}`,
      transformResponse: (res: { data: Insight }) => res.data,
      providesTags: (_r, _e, id) => [{ type: 'Insights', id }],
    }),

    createInsight: builder.mutation<Insight, { data: InsightText; files?: InsightFiles }>({
      query: ({ data, files }) => ({
        url: '/insights',
        method: 'POST',
        body: buildFormData(data, files),
      }),
      transformResponse: (res: { data: Insight }) => res.data,
      // placement rules can change other articles (only one featured), so refresh them all
      invalidatesTags: [{ type: 'Insights', id: 'LIST' }],
    }),

    updateInsight: builder.mutation<Insight, { id: string; data: Partial<InsightText>; files?: InsightFiles }>({
      query: ({ id, data, files }) => ({
        url: `/insights/${id}`,
        method: 'PATCH',
        body: buildFormData(data, files),
      }),
      transformResponse: (res: { data: Insight }) => res.data,
      invalidatesTags: (_r, _e, { id }) => [
        { type: 'Insights', id },
        { type: 'Insights', id: 'LIST' },
      ],
    }),

    deleteInsight: builder.mutation<{ message: string }, string>({
      query: (id) => ({ url: `/insights/${id}`, method: 'DELETE' }),
      // other articles may have listed this one as related
      invalidatesTags: ['Insights'],
    }),
  }),
})

export const {
  useGetInsightsContentQuery,
  useUpdateInsightsContentMutation,
  useGetAdminInsightCategoriesQuery,
  useCreateInsightCategoryMutation,
  useUpdateInsightCategoryMutation,
  useDeleteInsightCategoryMutation,
  useGetAdminInsightsQuery,
  useGetInsightByIdQuery,
  useCreateInsightMutation,
  useUpdateInsightMutation,
  useDeleteInsightMutation,
} = insightsApi
