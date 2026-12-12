import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithAuth } from './baseQuery'

/* ---------- Types (mirror backend/modules/home-about/homeAbout.interface.ts) ---------- */

export type Localized = { en: string; ar: string }

export interface HomeAboutImage {
  image: { url: string; publicId: string }
  alt: Localized
}

export type Media = { url: string; publicId: string }
export type Card = { title: Localized; text: Localized }
export type Value = Card & { icon: string }
export type Member = { key: string; name: Localized; role: Localized; photo?: Media; linkedin: string; email: string }
export interface AboutSections {
  seo: { title: string; description: string }
  breadcrumb: { eyebrow: Localized; title: Localized; accent: Localized; homeLabel: Localized; currentLabel: Localized; image?: Media }
  overview: { badge: Localized; title: Localized; description: Localized; cards: Card[] }
  values: { badge: Localized; title: Localized; items: Value[] }
  team: { badge: Localized; title: Localized; description: Localized; members: Member[] }
}

export interface HomeAbout extends AboutSections {
  _id: string
  badge: Localized
  title: Localized
  paragraphs: Localized[]
  chips: Localized[]
  experience: { value: Localized; label: Localized }
  primaryButton: { label: Localized; href: string }
  secondaryButton: { label: Localized; href: string }
  images: HomeAboutImage[]
  updatedAt: string
}

/** Every text field of the block. Pictures are sent separately as files. */
export interface HomeAboutPayload extends AboutSections {
  badge: Localized
  title: Localized
  paragraphs: Localized[]
  chips: Localized[]
  experience: { value: Localized; label: Localized }
  primaryButton: { label: Localized; href: string }
  secondaryButton: { label: Localized; href: string }
  images: { alt: Localized }[]
}

/* ---------- Multipart builder ---------- */

// Objects and arrays go as JSON strings; the backend parses them back.
// Pictures go as files under "image0" (first) and "image1" (second).
const buildFormData = (data: Partial<HomeAboutPayload>, image0?: File | null, image1?: File | null, extra: Record<string, File> = {}): FormData => {
  const fd = new FormData()

  for (const [key, value] of Object.entries(data)) {
    if (value === undefined || value === null) continue
    fd.append(key, typeof value === 'object' ? JSON.stringify(value) : String(value))
  }

  if (image0) fd.append('image0', image0)
  if (image1) fd.append('image1', image1)
  Object.entries(extra).forEach(([name, file]) => fd.append(name, file))
  return fd
}

/* ---------- API slice (admin routes: the auth token is added by baseQueryWithAuth) ---------- */

export const homeAboutApi = createApi({
  reducerPath: 'homeAboutApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['HomeAbout'],
  endpoints: (builder) => ({
    // GET /home-about
    getHomeAbout: builder.query<HomeAbout, void>({
      query: () => ({ url: '/home-about', method: 'GET' }),
      transformResponse: (res: { data: HomeAbout }) => res.data,
      providesTags: ['HomeAbout'],
    }),

    // PATCH /home-about  (multipart)
    updateHomeAbout: builder.mutation<
      HomeAbout,
      { data: HomeAboutPayload; image0?: File | null; image1?: File | null; extra?: Record<string, File> }
    >({
      query: ({ data, image0, image1, extra }) => ({
        url: '/home-about',
        method: 'PATCH',
        // Don't set Content-Type: fetchBaseQuery adds the multipart boundary.
        body: buildFormData(data, image0, image1, extra),
      }),
      transformResponse: (res: { data: HomeAbout }) => res.data,
      invalidatesTags: ['HomeAbout'],
    }),
  }),
})

export const { useGetHomeAboutQuery, useUpdateHomeAboutMutation } = homeAboutApi
