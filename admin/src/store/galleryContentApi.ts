// src/store/galleryContentApi.ts
// Mirrors backend/modules/gallery. Inject into the already registered admin
// apiSlice: authenticated requests, no new reducer or middleware registration.
import { apiSlice } from './apiSlice'

export type GalleryItemLang = 'en' | 'ar'
export interface GalleryItemLocalized {
  en: string
  ar: string
}
export interface GalleryItemMedia {
  url: string
  publicId: string
}
// Editable business content only (no database IDs, timestamps or publicIds).
export interface GalleryItemContentText {
  slug: string
  title: GalleryItemLocalized
  category: GalleryItemLocalized
  order: number
  isActive: boolean
  // Omit to keep the stored image; send "" to clear it.
  imageUrl?: string
}
export interface GalleryItemContent extends Omit<GalleryItemContentText, 'imageUrl'> {
  _id: string
  image: GalleryItemMedia
  createdAt: string
  updatedAt: string
}

// Optional create fields receive their defaults from the backend.
export type GalleryItemCreateData = Pick<GalleryItemContentText, 'slug' | 'title' | 'category'> &
  Partial<Omit<GalleryItemContentText, 'slug' | 'title' | 'category'>>
type ApiResponse<T> = { status: "success"; data: T }
type SaveInput<T> = { data: T; image?: File }
type DeleteResult = { _id: string; deleted: boolean }
export type GalleryItemSeedResult = { inserted: number; totalDefaults: number }

// FormData exactly matches the backend: "data" is JSON; "image" is a file.
// Do not set Content-Type manually. fetchBaseQuery adds the multipart boundary.
const buildBody = (data: Partial<GalleryItemContentText>, image?: File): FormData | Partial<GalleryItemContentText> => {
  if (!image) return data
  const body = new FormData()
  body.append('data', JSON.stringify(data))
  body.append('image', image)
  return body
}

const listTag = { type: 'GalleryItemContent' as const, id: 'LIST' }

export const galleryContentApi = apiSlice
  .enhanceEndpoints({ addTagTypes: ['GalleryItemContent'] })
  .injectEndpoints({
    endpoints: (builder) => ({
      // Admin collection read includes active and inactive records.
      getAdminGalleryItemsContent: builder.query<GalleryItemContent[], void>({
        query: () => '/gallery/admin',
        transformResponse: (res: ApiResponse<GalleryItemContent[]>) => res.data,
        providesTags: (result) => [
          listTag,
          ...(result ?? []).map(({ _id }) => ({ type: 'GalleryItemContent' as const, id: _id })),
        ],
      }),
      getAdminGalleryItemContent: builder.query<GalleryItemContent, string>({
        query: (id) => `/gallery/admin/${encodeURIComponent(id)}`,
        transformResponse: (res: ApiResponse<GalleryItemContent>) => res.data,
        providesTags: (_result, _error, id) => [{ type: 'GalleryItemContent', id }],
      }),
      createGalleryItemContent: builder.mutation<GalleryItemContent, SaveInput<GalleryItemCreateData>>({
        query: ({ data, image }) => ({
          url: '/gallery',
          method: 'POST',
          body: buildBody(data, image),
        }),
        transformResponse: (res: ApiResponse<GalleryItemContent>) => res.data,
        invalidatesTags: (_result, error) => (error ? [] : [listTag]),
      }),
      updateGalleryItemContent: builder.mutation<
        GalleryItemContent,
        { id: string } & SaveInput<Partial<GalleryItemContentText>>
      >({
        query: ({ id, data, image }) => ({
          url: `/gallery/${encodeURIComponent(id)}`,
          method: 'PATCH',
          body: buildBody(data, image),
        }),
        transformResponse: (res: ApiResponse<GalleryItemContent>) => res.data,
        invalidatesTags: (_result, error, { id }) =>
          error ? [] : [listTag, { type: 'GalleryItemContent', id }],
      }),
      deleteGalleryItemContent: builder.mutation<DeleteResult, string>({
        query: (id) => ({
          url: `/gallery/${encodeURIComponent(id)}`,
          method: 'DELETE',
        }),
        transformResponse: (res: ApiResponse<DeleteResult>) => res.data,
        invalidatesTags: (_result, error, id) =>
          error ? [] : [listTag, { type: 'GalleryItemContent', id }],
      }),
      // Explicit admin operation: create missing original records only.
      seedGalleryItemsContent: builder.mutation<GalleryItemSeedResult, void>({
        query: () => ({
          url: '/gallery/seed-defaults',
          method: 'POST',
          body: {},
        }),
        transformResponse: (res: ApiResponse<GalleryItemSeedResult>) => res.data,
        invalidatesTags: (_result, error) => (error ? [] : [listTag]),
      }),
    }),
    overrideExisting: false,
  })

export const {
  useGetAdminGalleryItemsContentQuery,
  useGetAdminGalleryItemContentQuery,
  useCreateGalleryItemContentMutation,
  useUpdateGalleryItemContentMutation,
  useDeleteGalleryItemContentMutation,
  useSeedGalleryItemsContentMutation,
} = galleryContentApi
