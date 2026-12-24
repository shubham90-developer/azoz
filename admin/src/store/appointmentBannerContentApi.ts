// src/store/appointmentBannerContentApi.ts
// Mirrors backend/modules/appointment-banner. Inject into the already registered admin
// apiSlice: authenticated requests, no new reducer or middleware registration.
import { apiSlice } from './apiSlice'

export type AppointmentBannerLang = 'en' | 'ar'
export interface AppointmentBannerLocalized {
  en: string
  ar: string
}
export interface AppointmentBannerMedia {
  url: string
  publicId: string
}
// Editable business content only (no database IDs, timestamps or publicIds).
export interface AppointmentBannerContentText {
  title: AppointmentBannerLocalized
  description: AppointmentBannerLocalized
  // Omit to keep the stored image; send "" to clear it.
  imageUrl?: string
}
export interface AppointmentBannerContent extends Omit<AppointmentBannerContentText, 'imageUrl'> {
  _id: string
  singleton: string
  image: AppointmentBannerMedia
  createdAt: string
  updatedAt: string
}
type ApiResponse<T> = { status: "success"; data: T }
type SaveInput<T> = { data: T; image?: File }

// FormData exactly matches the backend: "data" is JSON; "image" is a file.
// Do not set Content-Type manually. fetchBaseQuery adds the multipart boundary.
const buildBody = (data: Partial<AppointmentBannerContentText>, image?: File): FormData | Partial<AppointmentBannerContentText> => {
  if (!image) return data
  const body = new FormData()
  body.append('data', JSON.stringify(data))
  body.append('image', image)
  return body
}

export const appointmentBannerContentApi = apiSlice
  .enhanceEndpoints({ addTagTypes: ['AppointmentBannerContent'] })
  .injectEndpoints({
    endpoints: (builder) => ({
      // This is a singleton. The backend initializes it on the first GET.
      getAppointmentBannerContent: builder.query<AppointmentBannerContent, void>({
        query: () => '/appointment-banner',
        transformResponse: (res: ApiResponse<AppointmentBannerContent>) => res.data,
        providesTags: ['AppointmentBannerContent'],
      }),
      // Send only fields that should change. Arrays are replaced when supplied.
      updateAppointmentBannerContent: builder.mutation<AppointmentBannerContent, SaveInput<Partial<AppointmentBannerContentText>>>({
        query: ({ data, image }) => ({
          url: '/appointment-banner',
          method: 'PATCH',
          body: buildBody(data, image),
        }),
        transformResponse: (res: ApiResponse<AppointmentBannerContent>) => res.data,
        invalidatesTags: (_result, error) => (error ? [] : ['AppointmentBannerContent']),
      }),
    }),
    overrideExisting: false,
  })

export const {
  useGetAppointmentBannerContentQuery,
  useUpdateAppointmentBannerContentMutation,
} = appointmentBannerContentApi
