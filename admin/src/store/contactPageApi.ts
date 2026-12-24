import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithAuth } from './baseQuery'

export type FieldKey =
  | 'fullName'
  | 'companyName'
  | 'mobile'
  | 'email'
  | 'location'
  | 'projectType'
  | 'operableWallSystem'
  | 'width'
  | 'height'
  | 'area'
  | 'timeline'
  | 'floorPlan'
  | 'sitePhotos'
  | 'details'
export type OptionKey = 'location' | 'projectType' | 'operableWallSystem' | 'timeline'
export type FieldConfig = { label: string; placeholder: string; required: boolean }
export interface LanguageContent {
  eyebrow: string
  heading: string
  description: string
  address: string
  email: string
  phone: string
  mapEmbedUrl: string
  locationLabel: string
  emailLabel: string
  phoneLabel: string
  formTitle: string
  formDescription: string
  submitLabel: string
  successMessage: string
  sections: string[]
  fields: Record<FieldKey, FieldConfig>
  options: Record<OptionKey, string[]>
}
export type Language = 'en' | 'ar'
export interface Catalogue {
  url: string
  publicId: string
  originalName: string
}
export interface ContactContent extends LanguageContent {
  ar: LanguageContent
  catalogueLabel: Record<Language, string>
  catalogue: Record<Language, Catalogue | null>
}
export type ContactUpdate = Partial<LanguageContent> & { ar?: Partial<LanguageContent>; catalogueLabel?: Record<Language, string> }
export type EnquiryStatus = 'new' | 'in-progress' | 'resolved'
export interface Attachment {
  publicId: string
  resourceType: 'image' | 'raw'
  originalName: string
}
export interface ContactEnquiry {
  _id: string
  fullName: string
  companyName: string
  mobile: string
  email: string
  location: string
  projectType: string
  operableWallSystem: string
  timeline: string
  details: string
  width?: number
  height?: number
  area?: number
  floorPlan: Attachment[]
  sitePhotos: Attachment[]
  status: EnquiryStatus
  createdAt: string
  updatedAt: string
}
interface Response<T> {
  success: boolean
  data: T
}
interface EnquiryList extends Response<ContactEnquiry[]> {
  total: number
  page: number
  limit: number
}
export const contactPageApi = createApi({
  reducerPath: 'contactPageApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['ContactPage', 'QuotationEnquiries'],
  endpoints: (builder) => ({
    getContactPage: builder.query<ContactContent, void>({
      query: () => '/contact',
      transformResponse: (res: Response<ContactContent>) => res.data,
      providesTags: ['ContactPage'],
    }),
    updateContactPage: builder.mutation<ContactContent, ContactUpdate>({
      query: (body) => ({ url: '/contact', method: 'PATCH', body }),
      transformResponse: (res: Response<ContactContent>) => res.data,
      invalidatesTags: ['ContactPage'],
    }),
    uploadCatalogue: builder.mutation<ContactContent, { lang: Language; file: File }>({
      query: ({ lang, file }) => {
        const body = new FormData()
        body.append('catalogue', file)
        return { url: `/contact/catalogue/${lang}`, method: 'POST', body }
      },
      transformResponse: (res: Response<ContactContent>) => res.data,
      invalidatesTags: ['ContactPage'],
    }),
    deleteCatalogue: builder.mutation<ContactContent, Language>({
      query: (lang) => ({ url: `/contact/catalogue/${lang}`, method: 'DELETE' }),
      transformResponse: (res: Response<ContactContent>) => res.data,
      invalidatesTags: ['ContactPage'],
    }),
    getQuotationEnquiries: builder.query<EnquiryList, { page: number; limit: number; status?: EnquiryStatus }>({
      query: (params) => ({ url: '/contact/enquiries', params }),
      providesTags: ['QuotationEnquiries'],
    }),
    updateQuotationStatus: builder.mutation<ContactEnquiry, { id: string; status: EnquiryStatus }>({
      query: ({ id, status }) => ({ url: `/contact/enquiries/${id}/status`, method: 'PATCH', body: { status } }),
      transformResponse: (res: Response<ContactEnquiry>) => res.data,
      invalidatesTags: ['QuotationEnquiries'],
    }),
    deleteQuotationEnquiry: builder.mutation<void, string>({
      query: (id) => ({ url: `/contact/enquiries/${id}`, method: 'DELETE' }),
      invalidatesTags: ['QuotationEnquiries'],
    }),
  }),
})
export const {
  useGetContactPageQuery,
  useUpdateContactPageMutation,
  useUploadCatalogueMutation,
  useDeleteCatalogueMutation,
  useGetQuotationEnquiriesQuery,
  useUpdateQuotationStatusMutation,
  useDeleteQuotationEnquiryMutation,
} = contactPageApi
