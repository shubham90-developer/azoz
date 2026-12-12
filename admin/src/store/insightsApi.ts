import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithAuth } from './baseQuery'

/* ---------- types (mirror the backend dynamic-insights module) ---------- */

export const DYNAMIC_FIELD_TYPES = ['text', 'textarea', 'number', 'boolean', 'date', 'url', 'email', 'select', 'multiselect', 'image'] as const
export type DynamicFieldType = (typeof DYNAMIC_FIELD_TYPES)[number]

export type Localized = { en: string; ar: string }

export interface DynamicFieldOption {
  value: string
  label: Localized
}

export interface DynamicField {
  _id: string
  key: string // stored under data.<key>, cannot change
  label: Localized
  helpText: Localized
  placeholder: Localized
  group: string
  type: DynamicFieldType
  required: boolean
  localized: boolean
  filterable: boolean
  options: DynamicFieldOption[]
  min: number | null
  max: number | null
  pattern: string
  active: boolean
  order: number
  createdAt: string
  updatedAt: string
}

// Body of POST / PATCH /dynamic-insights/fields
export interface DynamicFieldInput {
  key?: string // only on create
  label: Localized
  helpText?: Localized
  placeholder?: Localized
  group?: string
  type: DynamicFieldType
  required?: boolean
  localized?: boolean
  filterable?: boolean
  options?: DynamicFieldOption[]
  min?: number | null
  max?: number | null
  pattern?: string
  active?: boolean
  order?: number
}

export interface DynamicMedia {
  url: string
  publicId: string
}

// Image fields: one list per language (same shape as the insights module)
export type DynamicImage = { en: DynamicMedia[]; ar: DynamicMedia[] }

export type DynamicStatus = 'draft' | 'published'

// Flat record: built-in fields plus one entry per dynamic field
export interface DynamicInsight {
  _id: string
  status: DynamicStatus
  publishedAt: string
  order: number
  createdAt: string
  updatedAt: string
  [key: string]: unknown
}

export interface DynamicInsightList {
  items: DynamicInsight[]
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface DynamicInsightQuery {
  page?: number
  limit?: number
  status?: DynamicStatus // admin list only
  search?: string
  sortBy?: string // 'publishedAt' | 'order' | 'createdAt' | 'updatedAt' | filterable field key
  sortOrder?: 'asc' | 'desc'
  filters?: Record<string, string | number | boolean | string[]>
}

export type DynamicFiles = Record<string, File | undefined> // keys: <imageKey>En / <imageKey>Ar

export interface DynamicInsightMutation {
  id?: string
  data: Record<string, unknown>
  files?: DynamicFiles
  clear?: string[] // field keys to empty (images: both languages)
}

/* ---------- helpers ---------- */

// Multipart body, same convention as the rest of the admin:
// objects and lists as JSON text, scalars as text, files as file parts.
// null / undefined are skipped (use `clear` to empty a field).
const buildFormData = (data?: object, files?: object): FormData => {
  const fd = new FormData()
  if (data) {
    Object.entries(data).forEach(([key, value]) => {
      if (value === undefined || value === null) return
      fd.append(key, typeof value === 'object' ? JSON.stringify(value) : String(value))
    })
  }
  if (files) {
    Object.entries(files).forEach(([key, file]) => {
      if (file instanceof File) fd.append(key, file)
    })
  }
  return fd
}

const withClear = (data: Record<string, unknown>, clear?: string[]) => (clear?.length ? { ...data, clear } : data)

const toParams = (q?: DynamicInsightQuery | void) => {
  if (!q) return undefined
  const params: Record<string, string | number> = {}
  if (q.page) params.page = q.page
  if (q.limit) params.limit = q.limit
  if (q.status) params.status = q.status
  if (q.search) params.search = q.search
  if (q.sortBy) params.sortBy = q.sortBy
  if (q.sortOrder) params.sortOrder = q.sortOrder
  if (q.filters && Object.keys(q.filters).length) params.filters = JSON.stringify(q.filters)
  return params
}

/* ---------- API slice ---------- */

export const insightsApi = createApi({
  reducerPath: 'insightsApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['DynamicFields', 'DynamicInsights'],

  endpoints: (builder) => ({
    /* ----- field definitions ----- */

    // every field, including inactive ones
    getDynamicFields: builder.query<DynamicField[], void>({
      query: () => '/dynamic-insights/admin/fields',
      transformResponse: (res: { data: DynamicField[] }) => res.data,
      providesTags: ['DynamicFields'],
    }),

    createDynamicField: builder.mutation<DynamicField, DynamicFieldInput>({
      query: (body) => ({ url: '/dynamic-insights/fields', method: 'POST', body }),
      transformResponse: (res: { data: DynamicField }) => res.data,
      invalidatesTags: ['DynamicFields', 'DynamicInsights'],
    }),

    updateDynamicField: builder.mutation<DynamicField, { id: string; data: Partial<DynamicFieldInput> }>({
      query: ({ id, data }) => ({ url: `/dynamic-insights/fields/${id}`, method: 'PATCH', body: data }),
      transformResponse: (res: { data: DynamicField }) => res.data,
      invalidatesTags: ['DynamicFields', 'DynamicInsights'],
    }),

    // purge = also remove the field's values from every insight (images included)
    deleteDynamicField: builder.mutation<{ message: string; valuesRemoved?: number }, { id: string; purge?: boolean }>({
      query: ({ id, purge }) => ({
        url: `/dynamic-insights/fields/${id}`,
        method: 'DELETE',
        params: purge ? { purge: 'true' } : undefined,
      }),
      transformResponse: (res: { message: string; valuesRemoved?: number }) => res,
      invalidatesTags: ['DynamicFields', 'DynamicInsights'],
    }),

    /* ----- insights (records) ----- */

    // every insight, including drafts and scheduled ones
    getDynamicInsights: builder.query<DynamicInsightList, DynamicInsightQuery | void>({
      query: (q) => ({ url: '/dynamic-insights/admin/list', params: toParams(q) }),
      transformResponse: (res: { data: DynamicInsightList }) => res.data,
      providesTags: ['DynamicInsights'],
    }),

    getDynamicInsightById: builder.query<DynamicInsight, string>({
      query: (id) => `/dynamic-insights/admin/${id}`,
      transformResponse: (res: { data: DynamicInsight }) => res.data,
      providesTags: (_r, _e, id) => [{ type: 'DynamicInsights', id }],
    }),

    createDynamicInsight: builder.mutation<DynamicInsight, DynamicInsightMutation>({
      query: ({ data, files, clear }) => ({
        url: '/dynamic-insights',
        method: 'POST',
        body: buildFormData(withClear(data, clear), files),
      }),
      transformResponse: (res: { data: DynamicInsight }) => res.data,
      invalidatesTags: ['DynamicInsights'],
    }),

    updateDynamicInsight: builder.mutation<DynamicInsight, DynamicInsightMutation & { id: string }>({
      query: ({ id, data, files, clear }) => ({
        url: `/dynamic-insights/${id}`,
        method: 'PATCH',
        body: buildFormData(withClear(data, clear), files),
      }),
      transformResponse: (res: { data: DynamicInsight }) => res.data,
      invalidatesTags: (_r, _e, { id }) => [{ type: 'DynamicInsights', id }, 'DynamicInsights'],
    }),

    deleteDynamicInsight: builder.mutation<{ message: string }, string>({
      query: (id) => ({ url: `/dynamic-insights/${id}`, method: 'DELETE' }),
      transformResponse: (res: { message: string }) => res,
      invalidatesTags: ['DynamicInsights'],
    }),
  }),
})

export const {
  useGetDynamicFieldsQuery,
  useCreateDynamicFieldMutation,
  useUpdateDynamicFieldMutation,
  useDeleteDynamicFieldMutation,
  useGetDynamicInsightsQuery,
  useGetDynamicInsightByIdQuery,
  useCreateDynamicInsightMutation,
  useUpdateDynamicInsightMutation,
  useDeleteDynamicInsightMutation,
} = insightsApi
