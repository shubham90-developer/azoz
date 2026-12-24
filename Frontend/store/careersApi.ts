import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { Localized, BannerMedia as Media } from "./bannerApi";

// The public backend returns both English and Arabic values.
export interface Career {
  _id: string;
  slug: string;
  title: Localized;
  employmentType: Localized;
  location: Localized;
  summary: Localized;
  postedAt: string;
  salary: Localized;
  vacancies: number;
  overview: Localized[];
  experience: Localized[];
  requirements: Localized[];
  qualifications: Localized[];
  responsibilities: Localized[];
  order: number;
  isActive: boolean;
  image: Media;
  createdAt: string;
  updatedAt: string;
}

export const careersApi = createApi({
  reducerPath: "careersApi",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api",
  }),
  refetchOnMountOrArgChange: true,
  tagTypes: ["Career"],
  endpoints: (builder) => ({
    getCareers: builder.query<Career[], void>({
      query: () => "/careers",
      transformResponse: (res: { data: Career[] }) => res.data ?? [],
      providesTags: (result) => [
        { type: "Career", id: "LIST" },
        ...(result ?? []).map((item) => ({ type: "Career" as const, id: item._id })),
      ],
    }),
    getCareerById: builder.query<Career, string>({
      query: (idOrSlug) => `/careers/${encodeURIComponent(idOrSlug)}`,
      transformResponse: (res: { data: Career }) => res.data,
      providesTags: (result, _error, idOrSlug) => [{ type: "Career", id: result?._id ?? idOrSlug }],
    }),
  }),
});

export const { useGetCareersQuery, useGetCareerByIdQuery } = careersApi;
