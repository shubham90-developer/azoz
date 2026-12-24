// src/store/careersContentApi.ts
// Mirrors backend/modules/careers. Inject into the already registered admin
// apiSlice: authenticated requests, no new reducer or middleware registration.
import { apiSlice } from './apiSlice'

export type CareerLang = 'en' | 'ar'
export interface CareerLocalized {
  en: string
  ar: string
}
export interface CareerMedia {
  url: string
  publicId: string
}
// Editable business content only (no database IDs, timestamps or publicIds).
export interface CareerContentText {
  slug: string
  title: CareerLocalized
  employmentType: CareerLocalized
  location: CareerLocalized
  summary: CareerLocalized
  postedAt: string
  salary: CareerLocalized
  vacancies: number
  overview: CareerLocalized[]
  experience: CareerLocalized[]
  requirements: CareerLocalized[]
  qualifications: CareerLocalized[]
  responsibilities: CareerLocalized[]
  order: number
  isActive: boolean
  // Omit to keep the stored image; send "" to clear it.
  imageUrl?: string
}
export interface CareerContent extends Omit<CareerContentText, 'imageUrl'> {
  _id: string
  image: CareerMedia
  createdAt: string
  updatedAt: string
}

// Optional create fields receive their defaults from the backend.
export type CareerCreateData = Pick<CareerContentText, 'slug' | 'title' | 'employmentType' | 'location' | 'summary'> &
  Partial<Omit<CareerContentText, 'slug' | 'title' | 'employmentType' | 'location' | 'summary'>>
type ApiResponse<T> = { status: "success"; data: T }
type SaveInput<T> = { data: T; image?: File }
type DeleteResult = { _id: string; deleted: boolean }
export type CareerSeedResult = { inserted: number; totalDefaults: number }

// FormData exactly matches the backend: "data" is JSON; "image" is a file.
// Do not set Content-Type manually. fetchBaseQuery adds the multipart boundary.
const buildBody = (data: Partial<CareerContentText>, image?: File): FormData | Partial<CareerContentText> => {
  if (!image) return data
  const body = new FormData()
  body.append('data', JSON.stringify(data))
  body.append('image', image)
  return body
}

const listTag = { type: 'CareerContent' as const, id: 'LIST' }

export const careersContentApi = apiSlice
  .enhanceEndpoints({ addTagTypes: ['CareerContent'] })
  .injectEndpoints({
    endpoints: (builder) => ({
      // Admin collection read includes active and inactive records.
      getAdminCareersContent: builder.query<CareerContent[], void>({
        query: () => '/careers/admin',
        transformResponse: (res: ApiResponse<CareerContent[]>) => res.data,
        providesTags: (result) => [
          listTag,
          ...(result ?? []).map(({ _id }) => ({ type: 'CareerContent' as const, id: _id })),
        ],
      }),
      getAdminCareerContent: builder.query<CareerContent, string>({
        query: (id) => `/careers/admin/${encodeURIComponent(id)}`,
        transformResponse: (res: ApiResponse<CareerContent>) => res.data,
        providesTags: (_result, _error, id) => [{ type: 'CareerContent', id }],
      }),
      createCareerContent: builder.mutation<CareerContent, SaveInput<CareerCreateData>>({
        query: ({ data, image }) => ({
          url: '/careers',
          method: 'POST',
          body: buildBody(data, image),
        }),
        transformResponse: (res: ApiResponse<CareerContent>) => res.data,
        invalidatesTags: (_result, error) => (error ? [] : [listTag]),
      }),
      updateCareerContent: builder.mutation<
        CareerContent,
        { id: string } & SaveInput<Partial<CareerContentText>>
      >({
        query: ({ id, data, image }) => ({
          url: `/careers/${encodeURIComponent(id)}`,
          method: 'PATCH',
          body: buildBody(data, image),
        }),
        transformResponse: (res: ApiResponse<CareerContent>) => res.data,
        invalidatesTags: (_result, error, { id }) =>
          error ? [] : [listTag, { type: 'CareerContent', id }],
      }),
      deleteCareerContent: builder.mutation<DeleteResult, string>({
        query: (id) => ({
          url: `/careers/${encodeURIComponent(id)}`,
          method: 'DELETE',
        }),
        transformResponse: (res: ApiResponse<DeleteResult>) => res.data,
        invalidatesTags: (_result, error, id) =>
          error ? [] : [listTag, { type: 'CareerContent', id }],
      }),
      // Explicit admin operation: create missing original records only.
      seedCareersContent: builder.mutation<CareerSeedResult, void>({
        query: () => ({
          url: '/careers/seed-defaults',
          method: 'POST',
          body: {},
        }),
        transformResponse: (res: ApiResponse<CareerSeedResult>) => res.data,
        invalidatesTags: (_result, error) => (error ? [] : [listTag]),
      }),
    }),
    overrideExisting: false,
  })

export const {
  useGetAdminCareersContentQuery,
  useGetAdminCareerContentQuery,
  useCreateCareerContentMutation,
  useUpdateCareerContentMutation,
  useDeleteCareerContentMutation,
  useSeedCareersContentMutation,
} = careersContentApi
