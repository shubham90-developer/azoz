// src/store/globalFootprintContentApi.ts
// Mirrors backend/modules/global-footprint. Inject into the already registered admin
// apiSlice: authenticated requests, no new reducer or middleware registration.
import { apiSlice } from './apiSlice'

export type GlobalFootprintLang = 'en' | 'ar'
export interface GlobalFootprintLocalized {
  en: string
  ar: string
}
export interface GlobalFootprintMedia {
  url: string
  publicId: string
}
// Editable business content only (no database IDs, timestamps or publicIds).
export interface GlobalFootprintContentText {
  slug: string
  country: GlobalFootprintLocalized
  city: GlobalFootprintLocalized
  officeType: GlobalFootprintLocalized
  officeName: GlobalFootprintLocalized
  address: GlobalFootprintLocalized
  description: GlobalFootprintLocalized
  latitude: number
  longitude: number
  order: number
  isActive: boolean
  // Omit to keep the stored image; send "" to clear it.
  imageUrl?: string
}
export interface GlobalFootprintContent extends Omit<GlobalFootprintContentText, 'imageUrl'> {
  _id: string
  image: GlobalFootprintMedia
  createdAt: string
  updatedAt: string
}

// Optional create fields receive their defaults from the backend.
export type GlobalFootprintCreateData = Pick<
  GlobalFootprintContentText,
  'slug' | 'country' | 'city' | 'officeType' | 'officeName' | 'address' | 'description' | 'latitude' | 'longitude'
> &
  Partial<
    Omit<GlobalFootprintContentText, 'slug' | 'country' | 'city' | 'officeType' | 'officeName' | 'address' | 'description' | 'latitude' | 'longitude'>
  >
type ApiResponse<T> = { status: 'success'; data: T }
type SaveInput<T> = { data: T; image?: File }
type DeleteResult = { _id: string; deleted: boolean }
export type GlobalFootprintSeedResult = { inserted: number; totalDefaults: number }

// FormData exactly matches the backend: "data" is JSON; "image" is a file.
// Do not set Content-Type manually. fetchBaseQuery adds the multipart boundary.
const buildBody = (data: Partial<GlobalFootprintContentText>, image?: File): FormData | Partial<GlobalFootprintContentText> => {
  if (!image) return data
  const body = new FormData()
  body.append('data', JSON.stringify(data))
  body.append('image', image)
  return body
}

const listTag = { type: 'GlobalFootprintContent' as const, id: 'LIST' }

export const globalFootprintContentApi = apiSlice.enhanceEndpoints({ addTagTypes: ['GlobalFootprintContent'] }).injectEndpoints({
  endpoints: (builder) => ({
    // Admin collection read includes active and inactive records.
    getAdminGlobalFootprintsContent: builder.query<GlobalFootprintContent[], void>({
      query: () => '/global-footprint/admin',
      transformResponse: (res: ApiResponse<GlobalFootprintContent[]>) => res.data,
      providesTags: (result) => [listTag, ...(result ?? []).map(({ _id }) => ({ type: 'GlobalFootprintContent' as const, id: _id }))],
    }),
    getAdminGlobalFootprintContent: builder.query<GlobalFootprintContent, string>({
      query: (id) => `/global-footprint/admin/${encodeURIComponent(id)}`,
      transformResponse: (res: ApiResponse<GlobalFootprintContent>) => res.data,
      providesTags: (_result, _error, id) => [{ type: 'GlobalFootprintContent', id }],
    }),
    createGlobalFootprintContent: builder.mutation<GlobalFootprintContent, SaveInput<GlobalFootprintCreateData>>({
      query: ({ data, image }) => ({
        url: '/global-footprint',
        method: 'POST',
        body: buildBody(data, image),
      }),
      transformResponse: (res: ApiResponse<GlobalFootprintContent>) => res.data,
      invalidatesTags: (_result, error) => (error ? [] : [listTag]),
    }),
    updateGlobalFootprintContent: builder.mutation<GlobalFootprintContent, { id: string } & SaveInput<Partial<GlobalFootprintContentText>>>({
      query: ({ id, data, image }) => ({
        url: `/global-footprint/${encodeURIComponent(id)}`,
        method: 'PATCH',
        body: buildBody(data, image),
      }),
      transformResponse: (res: ApiResponse<GlobalFootprintContent>) => res.data,
      invalidatesTags: (_result, error, { id }) => (error ? [] : [listTag, { type: 'GlobalFootprintContent', id }]),
    }),
    deleteGlobalFootprintContent: builder.mutation<DeleteResult, string>({
      query: (id) => ({
        url: `/global-footprint/${encodeURIComponent(id)}`,
        method: 'DELETE',
      }),
      transformResponse: (res: ApiResponse<DeleteResult>) => res.data,
      invalidatesTags: (_result, error, id) => (error ? [] : [listTag, { type: 'GlobalFootprintContent', id }]),
    }),
    // Explicit admin operation: create missing original records only.
    seedGlobalFootprintsContent: builder.mutation<GlobalFootprintSeedResult, void>({
      query: () => ({
        url: '/global-footprint/seed-defaults',
        method: 'POST',
        body: {},
      }),
      transformResponse: (res: ApiResponse<GlobalFootprintSeedResult>) => res.data,
      invalidatesTags: (_result, error) => (error ? [] : [listTag]),
    }),
  }),
  overrideExisting: false,
})

export const {
  useGetAdminGlobalFootprintsContentQuery,
  useGetAdminGlobalFootprintContentQuery,
  useCreateGlobalFootprintContentMutation,
  useUpdateGlobalFootprintContentMutation,
  useDeleteGlobalFootprintContentMutation,
  useSeedGlobalFootprintsContentMutation,
} = globalFootprintContentApi
