// src/store/industriesContentApi.ts
// AZOZ business-content API. Uses the already-registered apiSlice and its
// authenticated base query, so existing Redux store configuration is unchanged.
import { apiSlice } from './apiSlice'

export type IndustryLang = 'en' | 'ar'
export interface IndustryLocalized {
  en: string
  ar: string
}
export interface IndustryMedia {
  url: string
  publicId: string
}
export interface IndustryContentText {
  slug: string
  title: IndustryLocalized
  summary: IndustryLocalized
  description: IndustryLocalized
  needs: IndustryLocalized[]
  serviceIds: string[]
  order: number
  isActive: boolean
  // Omit to keep the currently stored image. Send "" to clear it.
  imageUrl?: string
}
export interface IndustryContent extends Omit<IndustryContentText, 'imageUrl'> {
  _id: string
  image: IndustryMedia
  createdAt: string
  updatedAt: string
}
type ApiResponse<T> = { status: 'success'; data: T }
type SaveInput<T> = { data: T; image?: File }
export type IndustrySeedResult = { inserted: number; totalDefaults: number }
type DeleteResult = { _id: string; deleted: boolean }

const buildBody = (data: Partial<IndustryContentText>, image?: File): FormData | Partial<IndustryContentText> => {
  if (!image) return data
  const body = new FormData()
  body.append('data', JSON.stringify(data))
  body.append('image', image)
  return body
}

const listTag = { type: 'IndustryContent' as const, id: 'LIST' }

export const industriesContentApi = apiSlice
  .enhanceEndpoints({ addTagTypes: ['IndustryContent'] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getAdminIndustriesContent: builder.query<IndustryContent[], void>({
        query: () => '/industries/admin',
        transformResponse: (res: ApiResponse<IndustryContent[]>) => res.data,
        providesTags: (result) => [
          listTag,
          ...(result ?? []).map(({ _id }) => ({ type: 'IndustryContent' as const, id: _id })),
        ],
      }),
      getAdminIndustryContent: builder.query<IndustryContent, string>({
        query: (id) => `/industries/admin/${encodeURIComponent(id)}`,
        transformResponse: (res: ApiResponse<IndustryContent>) => res.data,
        providesTags: (_result, _error, id) => [{ type: 'IndustryContent', id }],
      }),
      createIndustryContent: builder.mutation<IndustryContent, SaveInput<IndustryContentText>>({
        query: ({ data, image }) => ({
          url: '/industries',
          method: 'POST',
          body: buildBody(data, image),
        }),
        transformResponse: (res: ApiResponse<IndustryContent>) => res.data,
        invalidatesTags: (_result, error) => (error ? [] : [listTag]),
      }),
      updateIndustryContent: builder.mutation<
        IndustryContent,
        { id: string } & SaveInput<Partial<IndustryContentText>>
      >({
        query: ({ id, data, image }) => ({
          url: `/industries/${encodeURIComponent(id)}`,
          method: 'PATCH',
          body: buildBody(data, image),
        }),
        transformResponse: (res: ApiResponse<IndustryContent>) => res.data,
        invalidatesTags: (_result, error, { id }) =>
          error ? [] : [listTag, { type: 'IndustryContent', id }],
      }),
      deleteIndustryContent: builder.mutation<DeleteResult, string>({
        query: (id) => ({
          url: `/industries/${encodeURIComponent(id)}`,
          method: 'DELETE',
        }),
        transformResponse: (res: ApiResponse<DeleteResult>) => res.data,
        invalidatesTags: (_result, error, id) =>
          error ? [] : [listTag, { type: 'IndustryContent', id }],
      }),
      seedIndustriesContent: builder.mutation<IndustrySeedResult, void>({
        query: () => ({
          url: '/industries/seed-defaults',
          method: 'POST',
          body: {},
        }),
        transformResponse: (res: ApiResponse<IndustrySeedResult>) => res.data,
        invalidatesTags: (_result, error) => (error ? [] : [listTag]),
      }),
    }),
    overrideExisting: false,
  })

export const {
  useGetAdminIndustriesContentQuery,
  useGetAdminIndustryContentQuery,
  useCreateIndustryContentMutation,
  useUpdateIndustryContentMutation,
  useDeleteIndustryContentMutation,
  useSeedIndustriesContentMutation,
} = industriesContentApi
