import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

/* ---------- Types (mirror the backend interface) ---------- */

export type Localized = { en: string; ar: string };

export interface TrustedLogo {
  url: string;
  publicId: string;
}

export interface TrustedClients {
  _id: string;
  trustedLabel: Localized;
  count: Localized;
  countLabel: Localized;
  linkLabel: Localized;
  linkHref: string;
  logos: TrustedLogo[];
}

/* ---------- API slice (public site only reads) ---------- */

export const trustedClientsApi = createApi({
  reducerPath: "trustedClientsApi",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api",
  }),
  tagTypes: ["TrustedClients"],
  endpoints: (builder) => ({
    getTrustedClients: builder.query<TrustedClients, void>({
      query: () => "/trusted-clients",
      transformResponse: (res: { data: TrustedClients }) => res.data,
      providesTags: ["TrustedClients"],
    }),
  }),
});

export const { useGetTrustedClientsQuery } = trustedClientsApi;
