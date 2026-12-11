import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithAuth } from './baseQuery'

/* ---------- Types (mirror backend/modules/home-about/homeAbout.interface.ts) ---------- */

export type Localized = { en: string; ar: string }

export interface HomeAboutImage {
  image: { url: string; publicId: string }
  alt: Localized
}

export interface HomeAbout {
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
export interface HomeAboutPayload {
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
const buildFormData = (data: Partial<HomeAboutPayload>, image0?: File | null, image1?: File | null): FormData => {
  const fd = new FormData()

  for (const [key, value] of Object.entries(data)) {
    if (value === undefined || value === null) continue
    fd.append(key, typeof value === 'object' ? JSON.stringify(value) : String(value))
  }

  if (image0) fd.append('image0', image0)
  if (image1) fd.append('image1', image1)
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
    updateHomeAbout: builder.mutation<HomeAbout, { data: HomeAboutPayload; image0?: File | null; image1?: File | null }>({
      query: ({ data, image0, image1 }) => ({
        url: '/home-about',
        method: 'PATCH',
        // Don't set Content-Type: fetchBaseQuery adds the multipart boundary.
        body: buildFormData(data, image0, image1),
      }),
      transformResponse: (res: { data: HomeAbout }) => res.data,
      invalidatesTags: ['HomeAbout'],
    }),
  }),
})

export const { useGetHomeAboutQuery, useUpdateHomeAboutMutation } = homeAboutApi
