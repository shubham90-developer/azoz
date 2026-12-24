// src/store/termsAndConditionsContentApi.ts
// Mirrors backend/modules/terms-and-conditions. Inject into the already registered admin
// apiSlice: authenticated requests, no new reducer or middleware registration.
import { apiSlice } from './apiSlice'

export type TermsAndConditionsLang = 'en' | 'ar'
export interface TermsAndConditionsLocalized {
  en: string
  ar: string
}
export interface TermsAndConditionsSection {
  id: string
  title: TermsAndConditionsLocalized
  text: TermsAndConditionsLocalized
}
// Editable business content only (no database IDs, timestamps or publicIds).
export interface TermsAndConditionsContentText {
  description: TermsAndConditionsLocalized
  lastUpdated: string
  sections: TermsAndConditionsSection[]
}
export interface TermsAndConditionsContent extends TermsAndConditionsContentText {
  _id: string
  singleton: string
  createdAt: string
  updatedAt: string
}
type ApiResponse<T> = { status: "success"; data: T }
type SaveInput<T> = { data: T }

export const termsAndConditionsContentApi = apiSlice
  .enhanceEndpoints({ addTagTypes: ['TermsAndConditionsContent'] })
  .injectEndpoints({
    endpoints: (builder) => ({
      // This is a singleton. The backend initializes it on the first GET.
      getTermsAndConditionsContent: builder.query<TermsAndConditionsContent, void>({
        query: () => '/terms-and-conditions',
        transformResponse: (res: ApiResponse<TermsAndConditionsContent>) => res.data,
        providesTags: ['TermsAndConditionsContent'],
      }),
      // Send only fields that should change. Arrays are replaced when supplied.
      updateTermsAndConditionsContent: builder.mutation<TermsAndConditionsContent, SaveInput<Partial<TermsAndConditionsContentText>>>({
        query: ({ data }) => ({
          url: '/terms-and-conditions',
          method: 'PATCH',
          body: data,
        }),
        transformResponse: (res: ApiResponse<TermsAndConditionsContent>) => res.data,
        invalidatesTags: (_result, error) => (error ? [] : ['TermsAndConditionsContent']),
      }),
    }),
    overrideExisting: false,
  })

export const {
  useGetTermsAndConditionsContentQuery,
  useUpdateTermsAndConditionsContentMutation,
} = termsAndConditionsContentApi
