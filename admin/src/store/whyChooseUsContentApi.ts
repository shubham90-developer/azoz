// src/store/whyChooseUsContentApi.ts
// Mirrors backend/modules/why-choose-us. Inject into the already registered admin
// apiSlice: authenticated requests, no new reducer or middleware registration.
import { apiSlice } from './apiSlice'

export type WhyChooseUsLang = 'en' | 'ar'
export interface WhyChooseUsLocalized {
  en: string
  ar: string
}
export interface WhyChooseUsMedia {
  url: string
  publicId: string
}
// Editable business content only (no database IDs, timestamps or publicIds).
export interface WhyChooseUsContentText {
  title: WhyChooseUsLocalized
  paragraphs: WhyChooseUsLocalized[]
  features: WhyChooseUsLocalized[]
  // Omit to keep the stored image; send "" to clear it.
  imageUrl?: string
}
export interface WhyChooseUsContent extends Omit<WhyChooseUsContentText, 'imageUrl'> {
  _id: string
  singleton: string
  image: WhyChooseUsMedia
  createdAt: string
  updatedAt: string
}
type ApiResponse<T> = { status: "success"; data: T }
type SaveInput<T> = { data: T; image?: File }

// FormData exactly matches the backend: "data" is JSON; "image" is a file.
// Do not set Content-Type manually. fetchBaseQuery adds the multipart boundary.
const buildBody = (data: Partial<WhyChooseUsContentText>, image?: File): FormData | Partial<WhyChooseUsContentText> => {
  if (!image) return data
  const body = new FormData()
  body.append('data', JSON.stringify(data))
  body.append('image', image)
  return body
}

export const whyChooseUsContentApi = apiSlice
  .enhanceEndpoints({ addTagTypes: ['WhyChooseUsContent'] })
  .injectEndpoints({
    endpoints: (builder) => ({
      // This is a singleton. The backend initializes it on the first GET.
      getWhyChooseUsContent: builder.query<WhyChooseUsContent, void>({
        query: () => '/why-choose-us',
        transformResponse: (res: ApiResponse<WhyChooseUsContent>) => res.data,
        providesTags: ['WhyChooseUsContent'],
      }),
      // Send only fields that should change. Arrays are replaced when supplied.
      updateWhyChooseUsContent: builder.mutation<WhyChooseUsContent, SaveInput<Partial<WhyChooseUsContentText>>>({
        query: ({ data, image }) => ({
          url: '/why-choose-us',
          method: 'PATCH',
          body: buildBody(data, image),
        }),
        transformResponse: (res: ApiResponse<WhyChooseUsContent>) => res.data,
        invalidatesTags: (_result, error) => (error ? [] : ['WhyChooseUsContent']),
      }),
    }),
    overrideExisting: false,
  })

export const {
  useGetWhyChooseUsContentQuery,
  useUpdateWhyChooseUsContentMutation,
} = whyChooseUsContentApi
