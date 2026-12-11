// src/store/homeFaqApi.ts
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

/* ---------- Types (mirror the backend interface) ---------- */

export type Localized = { en: string; ar: string }

export interface FaqMedia {
  url: string
  publicId: string
}

export interface FaqQuestion {
  _id?: string
  question: Localized
  answer: Localized
  isActive: boolean
}

export interface FaqCategory {
  _id?: string
  name: Localized
  isActive: boolean
  questions: FaqQuestion[]
}

/** What the admin sends. The poster images are sent as files. */
export interface FaqVideoInput {
  /** a YouTube link or an 11-character id, the backend keeps only the id */
  youtubeId: Localized
  introLabel: Localized
  caption: Localized
  playLabel: Localized
}

export interface HomeFaqText {
  label: Localized
  title: Localized
  description: Localized
  tabsLabel: Localized
  video: FaqVideoInput
  categories: FaqCategory[]
}

export interface HomeFaq extends Omit<HomeFaqText, 'video'> {
  _id: string
  video: FaqVideoInput & { poster: { en: FaqMedia[]; ar: FaqMedia[] } }
  createdAt: string
  updatedAt: string
}

export interface UpdateHomeFaqArg {
  data?: Partial<HomeFaqText>
  files?: { posterEn?: File; posterAr?: File }
}

/* ---------- Multipart builder ---------- */

// The backend parses any field that starts with { or [ as JSON,
// so objects and arrays are stringified.
const buildFormData = (data?: object, files?: UpdateHomeFaqArg['files']): FormData => {
  const fd = new FormData()

  if (data) {
    for (const [key, value] of Object.entries(data)) {
      if (value === undefined || value === null) continue
      fd.append(key, typeof value === 'object' ? JSON.stringify(value) : String(value))
    }
  }

  if (files?.posterEn) fd.append('posterEn', files.posterEn)
  if (files?.posterAr) fd.append('posterAr', files.posterAr)

  return fd
}

/* ---------- API slice ---------- */

export const homeFaqApi = createApi({
  reducerPath: 'homeFaqApi',
  baseQuery: fetchBaseQuery({
    baseUrl: `${process.env.NEXT_PUBLIC_API_URL}`,
  }),
  tagTypes: ['HomeFaq'],
  endpoints: (builder) => ({
    // all=true so hidden categories and questions show up in the admin
    getHomeFaq: builder.query<HomeFaq, void>({
      query: () => '/home-faq?all=true',
      transformResponse: (res: { data: HomeFaq }) => res.data,
      providesTags: ['HomeFaq'],
    }),

    updateHomeFaq: builder.mutation<HomeFaq, UpdateHomeFaqArg>({
      query: ({ data, files }) => ({
        url: '/home-faq',
        method: 'PATCH',
        // Don't set Content-Type. fetchBaseQuery adds the multipart boundary.
        body: buildFormData(data, files),
      }),
      transformResponse: (res: { data: HomeFaq }) => res.data,
      invalidatesTags: ['HomeFaq'],
    }),
  }),
})

export const { useGetHomeFaqQuery, useUpdateHomeFaqMutation } = homeFaqApi
