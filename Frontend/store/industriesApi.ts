import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { Localized, BannerMedia as Media } from "./bannerApi";

// The public backend returns both English and Arabic values.
export interface Industry {
  _id: string;
  slug: string;
  title: Localized;
  summary: Localized;
  description: Localized;
  needs: Localized[];
  serviceIds: string[];
  order: number;
  isActive: boolean;
  image: Media;
  createdAt: string;
  updatedAt: string;
}

export const industriesApi = createApi({
  reducerPath: "industriesApi",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api",
  }),
  refetchOnMountOrArgChange: true,
  tagTypes: ["Industry"],
  endpoints: (builder) => ({
    getIndustries: builder.query<Industry[], void>({
      query: () => "/industries",
      transformResponse: (res: { data: Industry[] }) => res.data ?? [],
      providesTags: (result) => [
        { type: "Industry", id: "LIST" },
        ...(result ?? []).map((item) => ({ type: "Industry" as const, id: item._id })),
      ],
    }),
    getIndustryById: builder.query<Industry, string>({
      query: (idOrSlug) => `/industries/${encodeURIComponent(idOrSlug)}`,
      transformResponse: (res: { data: Industry }) => res.data,
      providesTags: (result, _error, idOrSlug) => [{ type: "Industry", id: result?._id ?? idOrSlug }],
    }),
  }),
});

export const { useGetIndustriesQuery, useGetIndustryByIdQuery } = industriesApi;
