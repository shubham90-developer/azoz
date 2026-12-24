// src/store/testimonialsContentApi.ts
// Mirrors backend/modules/testimonials. Inject into the already registered admin
// apiSlice: authenticated requests, no new reducer or middleware registration.
import { apiSlice } from './apiSlice'

export type TestimonialLang = 'en' | 'ar'
export interface TestimonialLocalized {
  en: string
  ar: string
}
// Editable business content only (no database IDs, timestamps or publicIds).
export interface TestimonialContentText {
  slug: string
  clientName: TestimonialLocalized
  company: TestimonialLocalized
  role: TestimonialLocalized
  city: TestimonialLocalized
  quote: TestimonialLocalized
  rating: number
  order: number
  isActive: boolean
}
export interface TestimonialContent extends TestimonialContentText {
  _id: string
  createdAt: string
  updatedAt: string
}

// Optional create fields receive their defaults from the backend.
export type TestimonialCreateData = Pick<TestimonialContentText, 'slug' | 'clientName' | 'quote' | 'rating'> &
  Partial<Omit<TestimonialContentText, 'slug' | 'clientName' | 'quote' | 'rating'>>
type ApiResponse<T> = { status: "success"; data: T }
type SaveInput<T> = { data: T }
type DeleteResult = { _id: string; deleted: boolean }

const listTag = { type: 'TestimonialContent' as const, id: 'LIST' }

export const testimonialsContentApi = apiSlice
  .enhanceEndpoints({ addTagTypes: ['TestimonialContent'] })
  .injectEndpoints({
    endpoints: (builder) => ({
      // Admin collection read includes active and inactive records.
      getAdminTestimonialsContent: builder.query<TestimonialContent[], void>({
        query: () => '/testimonials/admin',
        transformResponse: (res: ApiResponse<TestimonialContent[]>) => res.data,
        providesTags: (result) => [
          listTag,
          ...(result ?? []).map(({ _id }) => ({ type: 'TestimonialContent' as const, id: _id })),
        ],
      }),
      getAdminTestimonialContent: builder.query<TestimonialContent, string>({
        query: (id) => `/testimonials/admin/${encodeURIComponent(id)}`,
        transformResponse: (res: ApiResponse<TestimonialContent>) => res.data,
        providesTags: (_result, _error, id) => [{ type: 'TestimonialContent', id }],
      }),
      createTestimonialContent: builder.mutation<TestimonialContent, SaveInput<TestimonialCreateData>>({
        query: ({ data }) => ({
          url: '/testimonials',
          method: 'POST',
          body: data,
        }),
        transformResponse: (res: ApiResponse<TestimonialContent>) => res.data,
        invalidatesTags: (_result, error) => (error ? [] : [listTag]),
      }),
      updateTestimonialContent: builder.mutation<
        TestimonialContent,
        { id: string } & SaveInput<Partial<TestimonialContentText>>
      >({
        query: ({ id, data }) => ({
          url: `/testimonials/${encodeURIComponent(id)}`,
          method: 'PATCH',
          body: data,
        }),
        transformResponse: (res: ApiResponse<TestimonialContent>) => res.data,
        invalidatesTags: (_result, error, { id }) =>
          error ? [] : [listTag, { type: 'TestimonialContent', id }],
      }),
      deleteTestimonialContent: builder.mutation<DeleteResult, string>({
        query: (id) => ({
          url: `/testimonials/${encodeURIComponent(id)}`,
          method: 'DELETE',
        }),
        transformResponse: (res: ApiResponse<DeleteResult>) => res.data,
        invalidatesTags: (_result, error, id) =>
          error ? [] : [listTag, { type: 'TestimonialContent', id }],
      }),
    }),
    overrideExisting: false,
  })

export const {
  useGetAdminTestimonialsContentQuery,
  useGetAdminTestimonialContentQuery,
  useCreateTestimonialContentMutation,
  useUpdateTestimonialContentMutation,
  useDeleteTestimonialContentMutation,
} = testimonialsContentApi
