// src/store/workProcessApi.ts
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

/* ---------- Types (mirror the backend interface) ---------- */

export type Localized = { en: string; ar: string }

// Must match WORK_PROCESS_ICONS in the backend
export const WORK_PROCESS_ICONS = [
  'compass',
  'lightbulb',
  'ruler',
  'clipboard-check',
  'tools',
  'truck',
  'check-circle',
  'people',
  'gear',
  'search',
  'layers',
  'pencil',
] as const

export type WorkProcessIcon = (typeof WORK_PROCESS_ICONS)[number]

export interface WorkProcessStep {
  icon: WorkProcessIcon
  title: Localized
  text: Localized
}

export interface WorkProcessText {
  label: Localized
  watermark: Localized
  title: Localized
  description: Localized
  stepLabel: Localized
  steps: WorkProcessStep[]
}

export interface WorkProcess extends WorkProcessText {
  _id: string
  createdAt: string
  updatedAt: string
}

/* ---------- API slice ---------- */

export const workProcessApi = createApi({
  reducerPath: 'workProcessApi',
  baseQuery: fetchBaseQuery({
    baseUrl: `${process.env.NEXT_PUBLIC_API_URL}`,
  }),
  tagTypes: ['WorkProcess'],
  endpoints: (builder) => ({
    getWorkProcess: builder.query<WorkProcess, void>({
      query: () => '/work-process',
      transformResponse: (res: { data: WorkProcess }) => res.data,
      providesTags: ['WorkProcess'],
    }),

    updateWorkProcess: builder.mutation<WorkProcess, Partial<WorkProcessText>>({
      query: (body) => ({ url: '/work-process', method: 'PATCH', body }),
      transformResponse: (res: { data: WorkProcess }) => res.data,
      invalidatesTags: ['WorkProcess'],
    }),
  }),
})

export const { useGetWorkProcessQuery, useUpdateWorkProcessMutation } = workProcessApi
