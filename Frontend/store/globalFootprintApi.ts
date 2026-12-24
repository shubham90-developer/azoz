import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { Localized, BannerMedia as Media } from "./bannerApi";

// The public backend returns both English and Arabic values.
export interface GlobalFootprint {
  _id: string;
  slug: string;
  country: Localized;
  city: Localized;
  officeType: Localized;
  officeName: Localized;
  address: Localized;
  description: Localized;
  latitude: number;
  longitude: number;
  order: number;
  isActive: boolean;
  image: Media;
  createdAt: string;
  updatedAt: string;
}

export const globalFootprintApi = createApi({
  reducerPath: "globalFootprintApi",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api",
  }),
  refetchOnMountOrArgChange: true,
  tagTypes: ["GlobalFootprint"],
  endpoints: (builder) => ({
    getGlobalFootprint: builder.query<GlobalFootprint[], void>({
      query: () => "/global-footprint",
      transformResponse: (res: { data: GlobalFootprint[] }) => res.data ?? [],
      providesTags: (result) => [
        { type: "GlobalFootprint", id: "LIST" },
        ...(result ?? []).map((item) => ({ type: "GlobalFootprint" as const, id: item._id })),
      ],
    }),
    getGlobalFootprintById: builder.query<GlobalFootprint, string>({
      query: (idOrSlug) => `/global-footprint/${encodeURIComponent(idOrSlug)}`,
      transformResponse: (res: { data: GlobalFootprint }) => res.data,
      providesTags: (result, _error, idOrSlug) => [{ type: "GlobalFootprint", id: result?._id ?? idOrSlug }],
    }),
  }),
});

export const { useGetGlobalFootprintQuery, useGetGlobalFootprintByIdQuery } = globalFootprintApi;
