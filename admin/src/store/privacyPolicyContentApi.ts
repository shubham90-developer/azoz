// src/store/privacyPolicyContentApi.ts
// Mirrors backend/modules/privacy-policy. Inject into the already registered admin
// apiSlice: authenticated requests, no new reducer or middleware registration.
import { apiSlice } from './apiSlice'

export type PrivacyPolicyLang = 'en' | 'ar'
export interface PrivacyPolicyLocalized {
  en: string
  ar: string
}
export interface PrivacyPolicySection {
  id: string
  title: PrivacyPolicyLocalized
  text: PrivacyPolicyLocalized
}
// Editable business content only (no database IDs, timestamps or publicIds).
export interface PrivacyPolicyContentText {
  description: PrivacyPolicyLocalized
  lastUpdated: string
  sections: PrivacyPolicySection[]
}
export interface PrivacyPolicyContent extends PrivacyPolicyContentText {
  _id: string
  singleton: string
  createdAt: string
  updatedAt: string
}
type ApiResponse<T> = { status: "success"; data: T }
type SaveInput<T> = { data: T }

export const privacyPolicyContentApi = apiSlice
  .enhanceEndpoints({ addTagTypes: ['PrivacyPolicyContent'] })
  .injectEndpoints({
    endpoints: (builder) => ({
      // This is a singleton. The backend initializes it on the first GET.
      getPrivacyPolicyContent: builder.query<PrivacyPolicyContent, void>({
        query: () => '/privacy-policy',
        transformResponse: (res: ApiResponse<PrivacyPolicyContent>) => res.data,
        providesTags: ['PrivacyPolicyContent'],
      }),
      // Send only fields that should change. Arrays are replaced when supplied.
      updatePrivacyPolicyContent: builder.mutation<PrivacyPolicyContent, SaveInput<Partial<PrivacyPolicyContentText>>>({
        query: ({ data }) => ({
          url: '/privacy-policy',
          method: 'PATCH',
          body: data,
        }),
        transformResponse: (res: ApiResponse<PrivacyPolicyContent>) => res.data,
        invalidatesTags: (_result, error) => (error ? [] : ['PrivacyPolicyContent']),
      }),
    }),
    overrideExisting: false,
  })

export const {
  useGetPrivacyPolicyContentQuery,
  useUpdatePrivacyPolicyContentMutation,
} = privacyPolicyContentApi
