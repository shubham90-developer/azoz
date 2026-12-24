// src/store/serviceAreasContentApi.ts
// Mirrors backend/modules/service-areas. Inject into the already registered admin
// apiSlice: authenticated requests, no new reducer or middleware registration.
import { apiSlice } from './apiSlice'

export type ServiceAreaLang = 'en' | 'ar'
export interface ServiceAreaLocalized {
  en: string
  ar: string
}
export interface ServiceAreaMedia {
  url: string
  publicId: string
}
// Editable business content only (no database IDs, timestamps or publicIds).
export interface ServiceAreaContentText {
  slug: string
  title: ServiceAreaLocalized
  description: ServiceAreaLocalized
  order: number
  isActive: boolean
  // Omit to keep the stored image; send "" to clear it.
  imageUrl?: string
}
export interface ServiceAreaContent extends Omit<ServiceAreaContentText, 'imageUrl'> {
  _id: string
  image: ServiceAreaMedia
  createdAt: string
  updatedAt: string
}

// Optional create fields receive their defaults from the backend.
export type ServiceAreaCreateData = Pick<ServiceAreaContentText, 'slug' | 'title' | 'description'> &
  Partial<Omit<ServiceAreaContentText, 'slug' | 'title' | 'description'>>
type ApiResponse<T> = { status: "success"; data: T }
type SaveInput<T> = { data: T; image?: File }
type DeleteResult = { _id: string; deleted: boolean }
export type ServiceAreaSeedResult = { inserted: number; totalDefaults: number }

// FormData exactly matches the backend: "data" is JSON; "image" is a file.
// Do not set Content-Type manually. fetchBaseQuery adds the multipart boundary.
const buildBody = (data: Partial<ServiceAreaContentText>, image?: File): FormData | Partial<ServiceAreaContentText> => {
  if (!image) return data
  const body = new FormData()
  body.append('data', JSON.stringify(data))
  body.append('image', image)
  return body
}

const listTag = { type: 'ServiceAreaContent' as const, id: 'LIST' }

export const serviceAreasContentApi = apiSlice
  .enhanceEndpoints({ addTagTypes: ['ServiceAreaContent'] })
  .injectEndpoints({
    endpoints: (builder) => ({
      // Admin collection read includes active and inactive records.
      getAdminServiceAreasContent: builder.query<ServiceAreaContent[], void>({
        query: () => '/service-areas/admin',
        transformResponse: (res: ApiResponse<ServiceAreaContent[]>) => res.data,
        providesTags: (result) => [
          listTag,
          ...(result ?? []).map(({ _id }) => ({ type: 'ServiceAreaContent' as const, id: _id })),
        ],
      }),
      getAdminServiceAreaContent: builder.query<ServiceAreaContent, string>({
        query: (id) => `/service-areas/admin/${encodeURIComponent(id)}`,
        transformResponse: (res: ApiResponse<ServiceAreaContent>) => res.data,
        providesTags: (_result, _error, id) => [{ type: 'ServiceAreaContent', id }],
      }),
      createServiceAreaContent: builder.mutation<ServiceAreaContent, SaveInput<ServiceAreaCreateData>>({
        query: ({ data, image }) => ({
          url: '/service-areas',
          method: 'POST',
          body: buildBody(data, image),
        }),
        transformResponse: (res: ApiResponse<ServiceAreaContent>) => res.data,
        invalidatesTags: (_result, error) => (error ? [] : [listTag]),
      }),
      updateServiceAreaContent: builder.mutation<
        ServiceAreaContent,
        { id: string } & SaveInput<Partial<ServiceAreaContentText>>
      >({
        query: ({ id, data, image }) => ({
          url: `/service-areas/${encodeURIComponent(id)}`,
          method: 'PATCH',
          body: buildBody(data, image),
        }),
        transformResponse: (res: ApiResponse<ServiceAreaContent>) => res.data,
        invalidatesTags: (_result, error, { id }) =>
          error ? [] : [listTag, { type: 'ServiceAreaContent', id }],
      }),
      deleteServiceAreaContent: builder.mutation<DeleteResult, string>({
        query: (id) => ({
          url: `/service-areas/${encodeURIComponent(id)}`,
          method: 'DELETE',
        }),
        transformResponse: (res: ApiResponse<DeleteResult>) => res.data,
        invalidatesTags: (_result, error, id) =>
          error ? [] : [listTag, { type: 'ServiceAreaContent', id }],
      }),
      // Explicit admin operation: create missing original records only.
      seedServiceAreasContent: builder.mutation<ServiceAreaSeedResult, void>({
        query: () => ({
          url: '/service-areas/seed-defaults',
          method: 'POST',
          body: {},
        }),
        transformResponse: (res: ApiResponse<ServiceAreaSeedResult>) => res.data,
        invalidatesTags: (_result, error) => (error ? [] : [listTag]),
      }),
    }),
    overrideExisting: false,
  })

export const {
  useGetAdminServiceAreasContentQuery,
  useGetAdminServiceAreaContentQuery,
  useCreateServiceAreaContentMutation,
  useUpdateServiceAreaContentMutation,
  useDeleteServiceAreaContentMutation,
  useSeedServiceAreasContentMutation,
} = serviceAreasContentApi
