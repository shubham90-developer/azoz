import { apiSlice } from './apiSlice'

export const CAREER_APPLICATION_STATUSES = ['pending', 'reviewing', 'shortlisted', 'rejected', 'hired'] as const
export type CareerApplicationStatus = (typeof CAREER_APPLICATION_STATUSES)[number]

export interface CareerApplication {
  _id: string
  careerId: string
  careerSlug: string
  position: { en: string; ar: string }
  name: string
  email: string
  phone: string
  message: string
  status: CareerApplicationStatus
  resume: {
    fileName: string
    mimeType: string
    size: number
  }
  createdAt: string
  updatedAt: string
}

export interface CareerApplicationsParams {
  page?: number
  limit?: number
  status?: CareerApplicationStatus
  careerId?: string
  search?: string
}

export interface CareerApplicationsResult {
  items: CareerApplication[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

interface ApiResponse<T> {
  status: 'success'
  data: T
}

const listTag = { type: 'CareerApplication' as const, id: 'LIST' }
const recordTag = (id: string) => ({ type: 'CareerApplication' as const, id })
const resource = '/career-applications'

export const careerApplicationsApi = apiSlice.enhanceEndpoints({ addTagTypes: ['CareerApplication'] }).injectEndpoints({
  endpoints: (builder) => ({
    getCareerApplications: builder.query<CareerApplicationsResult, CareerApplicationsParams>({
      query: (params) => ({ url: resource, params }),
      transformResponse: (res: ApiResponse<CareerApplicationsResult>) => res.data,
      // Applicant data should not remain cached after the page is closed.
      keepUnusedDataFor: 0,
      providesTags: (result) => [listTag, ...(result?.items ?? []).map((item) => recordTag(item._id))],
    }),

    getCareerApplication: builder.query<CareerApplication, string>({
      query: (id) => `${resource}/${encodeURIComponent(id)}`,
      transformResponse: (res: ApiResponse<CareerApplication>) => res.data,
      keepUnusedDataFor: 0,
      providesTags: (_result, _error, id) => [recordTag(id)],
    }),

    updateCareerApplicationStatus: builder.mutation<Pick<CareerApplication, '_id' | 'status'>, { id: string; status: CareerApplicationStatus }>({
      query: ({ id, status }) => ({
        url: `${resource}/${encodeURIComponent(id)}/status`,
        method: 'PATCH',
        body: { status },
      }),
      transformResponse: (res: ApiResponse<CareerApplication>) => ({ _id: res.data._id, status: res.data.status }),
      invalidatesTags: (_result, error, { id }) => (error ? [] : [listTag, recordTag(id)]),
    }),

    deleteCareerApplication: builder.mutation<{ deleted: boolean }, string>({
      query: (id) => ({ url: `${resource}/${encodeURIComponent(id)}`, method: 'DELETE' }),
      transformResponse: (res: ApiResponse<{ deleted: boolean }>) => res.data,
      invalidatesTags: (_result, error, id) => (error ? [] : [listTag, recordTag(id)]),
    }),

    // Download through the authenticated base query, not a public link.
    // The Blob is consumed here and never returned into the Redux cache.
    downloadCareerResume: builder.mutation<{ downloaded: true }, { id: string; fileName: string }>({
      async queryFn({ id, fileName }, _api, _options, baseQuery) {
        if (typeof window === 'undefined') {
          return { error: { status: 'CUSTOM_ERROR', error: 'Resume downloads require a browser.' } }
        }

        const result = await baseQuery({
          url: `${resource}/${encodeURIComponent(id)}/resume`,
          method: 'GET',
          cache: 'no-store',
          responseHandler: async (response) => {
            if (response.ok) return response.blob()
            const body = await response.text()
            try {
              return JSON.parse(body)
            } catch {
              return { message: 'Unable to download resume.' }
            }
          },
        })

        if (result.error) return { error: result.error }
        if (!(result.data instanceof Blob) || result.data.size === 0) {
          return { error: { status: 'CUSTOM_ERROR', error: 'Invalid or empty resume file.' } }
        }

        const mime = result.data.type.toLowerCase()
        if (
          mime &&
          ![
            'application/octet-stream',
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          ].includes(mime)
        ) {
          return { error: { status: 'CUSTOM_ERROR', error: 'Unexpected resume response.' } }
        }

        let objectUrl: string | undefined
        let link: HTMLAnchorElement | undefined
        try {
          objectUrl = URL.createObjectURL(result.data)
          link = document.createElement('a')
          link.href = objectUrl
          link.download = fileName.replace(/[\\/]/g, '_') || 'resume'
          link.style.display = 'none'
          document.body.appendChild(link)
          link.click()
          return { data: { downloaded: true as const } }
        } catch {
          return { error: { status: 'CUSTOM_ERROR', error: 'Unable to start resume download.' } }
        } finally {
          link?.remove()
          if (objectUrl) {
            const url = objectUrl
            window.setTimeout(() => URL.revokeObjectURL(url), 1000)
          }
        }
      },
    }),
  }),
  overrideExisting: false,
})

export const {
  useGetCareerApplicationsQuery,
  useGetCareerApplicationQuery,
  useUpdateCareerApplicationStatusMutation,
  useDeleteCareerApplicationMutation,
  useDownloadCareerResumeMutation,
} = careerApplicationsApi
