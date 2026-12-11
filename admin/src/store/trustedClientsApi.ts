// src/store/trustedClientsApi.ts
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

/* ---------- Types (mirror the backend interface) ---------- */

export type Localized = { en: string; ar: string }

export interface TrustedLogo {
  url: string
  publicId: string
}

/** Text fields of the "Trusted by 500+ clients" strip */
export interface TrustedClientsText {
  trustedLabel: Localized
  count: Localized
  countLabel: Localized
  linkLabel: Localized
  linkHref: string
}

export interface TrustedClients extends TrustedClientsText {
  _id: string
  logos: TrustedLogo[]
  createdAt: string
  updatedAt: string
}

export interface UpdateTrustedClientsArg {
  data?: Partial<TrustedClientsText>
  /** new logo files, added to the existing ones */
  files?: File[]
  /** publicIds of existing logos to delete */
  removePublicIds?: string[]
}

/* ---------- Multipart builder ---------- */

// The backend parses any field that starts with { or [ as JSON,
// so objects are stringified and everything else is sent as-is.
const buildFormData = (data?: object, files?: File[]): FormData => {
  const fd = new FormData()

  if (data) {
    for (const [key, value] of Object.entries(data)) {
      if (value === undefined || value === null) continue
      fd.append(key, typeof value === 'object' ? JSON.stringify(value) : String(value))
    }
  }

  // field name "logos" must match the backend router
  files?.forEach((file) => fd.append('logos', file))

  return fd
}

/* ---------- API slice ---------- */

export const trustedClientsApi = createApi({
  reducerPath: 'trustedClientsApi',
  baseQuery: fetchBaseQuery({
    baseUrl: `${process.env.NEXT_PUBLIC_API_URL}`,
  }),
  tagTypes: ['TrustedClients'],
  endpoints: (builder) => ({
    getTrustedClients: builder.query<TrustedClients, void>({
      query: () => '/trusted-clients',
      transformResponse: (res: { data: TrustedClients }) => res.data,
      providesTags: ['TrustedClients'],
    }),

    updateTrustedClients: builder.mutation<TrustedClients, UpdateTrustedClientsArg>({
      query: ({ data, files, removePublicIds }) => ({
        url: '/trusted-clients',
        method: 'PATCH',
        // Don't set Content-Type. fetchBaseQuery adds the multipart boundary.
        body: buildFormData({ ...data, ...(removePublicIds && { removePublicIds }) }, files),
      }),
      transformResponse: (res: { data: TrustedClients }) => res.data,
      invalidatesTags: ['TrustedClients'],
    }),
  }),
})

export const { useGetTrustedClientsQuery, useUpdateTrustedClientsMutation } = trustedClientsApi
