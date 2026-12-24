import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { Localized } from "./bannerApi";

// The public backend returns both English and Arabic values.
export interface Testimonial {
  _id: string;
  slug: string;
  clientName: Localized;
  company: Localized;
  role: Localized;
  city: Localized;
  quote: Localized;
  rating: number;
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export const testimonialsApi = createApi({
  reducerPath: "testimonialsApi",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api",
  }),
  refetchOnMountOrArgChange: true,
  tagTypes: ["Testimonial"],
  endpoints: (builder) => ({
    getTestimonials: builder.query<Testimonial[], void>({
      query: () => "/testimonials",
      transformResponse: (res: { data: Testimonial[] }) => res.data ?? [],
      providesTags: (result) => [
        { type: "Testimonial", id: "LIST" },
        ...(result ?? []).map((item) => ({ type: "Testimonial" as const, id: item._id })),
      ],
    }),
    getTestimonialById: builder.query<Testimonial, string>({
      query: (idOrSlug) => `/testimonials/${encodeURIComponent(idOrSlug)}`,
      transformResponse: (res: { data: Testimonial }) => res.data,
      providesTags: (result, _error, idOrSlug) => [{ type: "Testimonial", id: result?._id ?? idOrSlug }],
    }),
  }),
});

export const { useGetTestimonialsQuery, useGetTestimonialByIdQuery } = testimonialsApi;
