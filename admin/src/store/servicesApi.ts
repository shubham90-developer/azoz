// src/store/servicesApi.ts
import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithAuth } from './baseQuery'

/* ---------- Types (mirror backend/modules/services/interface.ts) ---------- */

export type Lang = 'en' | 'ar'
export type Localized = { en: string; ar: string }

export interface Media {
  url: string
  publicId: string
}

export interface LocalizedMedia {
  en: Media[]
  ar: Media[]
}

// Must match SERVICE_ICONS in the backend (and the icon map on the website)
export const SERVICE_ICONS = [
  'landmark',
  'building',
  'library',
  'anchor',
  'mountain',
  'sprout',
  'waves',
  'layout-grid',
  'volume',
  'piggy-bank',
  'paintbrush',
  'repeat',
  'search',
  'clipboard-list',
  'award',
  'globe',
  'settings',
  'shield-check',
  'clock',
  'wrench',
  'star',
] as const

export type ServiceIcon = (typeof SERVICE_ICONS)[number]

export interface ServiceSystemType {
  heading: Localized
  name: Localized
  text: Localized
  featuresLabel: Localized
  features: Localized[]
}

export interface ServiceIconItem {
  icon: ServiceIcon
  title: Localized
  text: Localized
}

export interface ServiceFaqItem {
  question: Localized
  answer: Localized
}

/** Text of an overview photo. `_id` is sent for photos that already exist. */
export interface ServiceOverviewPhotoText {
  _id?: string
  alt: Localized
}

/** Every text field of a service. Images are sent separately as files. */
export interface ServiceText {
  slug: string
  order: number
  isActive: boolean

  card: { title: Localized; tagline: Localized; description: Localized; icon: ServiceIcon }

  hero: {
    eyebrow: Localized
    heading: Localized
    paragraph: Localized
    contactButtonLabel: Localized
    contactButtonHref: string
    phone?: string
  }

  overview: { heading: Localized; paragraphs: Localized[] }
  whatIs: { heading: Localized; text: Localized; applications: Localized[] }
  systemTypes: ServiceSystemType[]
  benefits: { heading: Localized; items: ServiceIconItem[] }
  places: { label: Localized; heading: Localized; places: Localized[] }
  whyChooseUs: { label: Localized; heading: Localized; items: ServiceIconItem[] }
  faq: { label: Localized; heading: Localized; description: Localized; items: ServiceFaqItem[] }
  seo: { metaTitle: Localized; metaDescription: Localized }

  overviewPhotos: ServiceOverviewPhotoText[]
}

/** Full service as returned by GET /services/admin. Dates arrive as ISO strings. */
export interface IService extends Omit<ServiceText, 'overviewPhotos'> {
  _id: string
  cardImage: LocalizedMedia
  heroImage: LocalizedMedia
  seoImage: LocalizedMedia
  overviewPhotos: { _id: string; alt: Localized; image: LocalizedMedia }[]
  createdAt: string
  updatedAt: string
}

/* ---------- Files ---------- */

export type SingleMediaKey = 'cardImage' | 'heroImage' | 'seoImage'
export type LangFiles = Partial<Record<Lang, File>>

export interface ServiceFiles {
  /** cardImage / heroImage / seoImage, one file per language */
  single?: Partial<Record<SingleMediaKey, LangFiles>>
  /** index = position in `text.overviewPhotos` */
  overviewPhotos?: LangFiles[]
}

/* ---------- Multipart builder ---------- */

const suffix = (lang: Lang) => (lang === 'en' ? 'En' : 'Ar')

// Objects and arrays go as JSON strings; the backend parses them back.
// File field names must match the controller: cardImageEn, overviewPhotoAr_1, ...
const buildFormData = (text: Partial<ServiceText>, files?: ServiceFiles, removePublicIds?: string[]) => {
  const fd = new FormData()

  Object.entries(text).forEach(([key, value]) => {
    if (value === undefined || value === null) return
    fd.append(key, typeof value === 'object' ? JSON.stringify(value) : String(value))
  })

  if (removePublicIds?.length) fd.append('removePublicIds', JSON.stringify(removePublicIds))

  Object.entries(files?.single ?? {}).forEach(([key, perLang]) => {
    ;(['en', 'ar'] as const).forEach((lang) => {
      const file = perLang?.[lang]
      if (file instanceof File) fd.append(`${key}${suffix(lang)}`, file)
    })
  })

  files?.overviewPhotos?.forEach((perLang, index) => {
    ;(['en', 'ar'] as const).forEach((lang) => {
      const file = perLang?.[lang]
      if (file instanceof File) fd.append(`overviewPhoto${suffix(lang)}_${index}`, file)
    })
  })

  return fd
}

/* ---------- API slice ---------- */

export const servicesApi = createApi({
  reducerPath: 'servicesApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['Services'],
  endpoints: (builder) => ({
    // admin-only: every service, including hidden ones, with both languages
    getAdminServices: builder.query<IService[], void>({
      query: () => '/services/admin',
      transformResponse: (res: { data: IService[] }) => res.data,
      providesTags: ['Services'],
    }),

    createService: builder.mutation<IService, { text: ServiceText; files?: ServiceFiles }>({
      query: ({ text, files }) => ({
        url: '/services',
        method: 'POST',
        body: buildFormData(text, files),
      }),
      transformResponse: (res: { data: IService }) => res.data,
      invalidatesTags: ['Services'],
    }),

    // Any part of `text` that is sent replaces the saved one,
    // so { isActive } alone is a valid quick update.
    updateService: builder.mutation<IService, { id: string; text: Partial<ServiceText>; files?: ServiceFiles; removePublicIds?: string[] }>({
      query: ({ id, text, files, removePublicIds }) => ({
        url: `/services/${id}`,
        method: 'PATCH',
        body: buildFormData(text, files, removePublicIds),
      }),
      transformResponse: (res: { data: IService }) => res.data,
      invalidatesTags: ['Services'],
    }),

    deleteService: builder.mutation<{ message: string }, string>({
      query: (id) => ({ url: `/services/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Services'],
    }),
  }),
})

export const { useGetAdminServicesQuery, useCreateServiceMutation, useUpdateServiceMutation, useDeleteServiceMutation } = servicesApi
