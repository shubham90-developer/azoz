import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { Localized, BannerMedia as Media } from "./bannerApi";

// The public backend returns both English and Arabic values.
export interface ServiceArea {
  _id: string;
  slug: string;
  title: Localized;
  description: Localized;
  order: number;
  isActive: boolean;
  image: Media;
  createdAt: string;
  updatedAt: string;
}

export const serviceAreasApi = createApi({
  reducerPath: "serviceAreasApi",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api",
  }),
  refetchOnMountOrArgChange: true,
  tagTypes: ["ServiceArea"],
  endpoints: (builder) => ({
    getServiceAreas: builder.query<ServiceArea[], void>({
      query: () => "/service-areas",
      transformResponse: (res: { data: ServiceArea[] }) => res.data ?? [],
      providesTags: (result) => [
        { type: "ServiceArea", id: "LIST" },
        ...(result ?? []).map((item) => ({ type: "ServiceArea" as const, id: item._id })),
      ],
    }),
    getServiceAreaById: builder.query<ServiceArea, string>({
      query: (idOrSlug) => `/service-areas/${encodeURIComponent(idOrSlug)}`,
      transformResponse: (res: { data: ServiceArea }) => res.data,
      providesTags: (result, _error, idOrSlug) => [{ type: "ServiceArea", id: result?._id ?? idOrSlug }],
    }),
  }),
});

export const { useGetServiceAreasQuery, useGetServiceAreaByIdQuery } = serviceAreasApi;
