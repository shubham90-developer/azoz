import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { Localized, BannerMedia as Media } from "./bannerApi";

// The public backend returns both English and Arabic values.
export interface GalleryItem {
  _id: string;
  slug: string;
  title: Localized;
  category: Localized;
  order: number;
  isActive: boolean;
  image: Media;
  createdAt: string;
  updatedAt: string;
}

export const galleryApi = createApi({
  reducerPath: "galleryApi",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api",
  }),
  refetchOnMountOrArgChange: true,
  tagTypes: ["GalleryItem"],
  endpoints: (builder) => ({
    getGallery: builder.query<GalleryItem[], void>({
      query: () => "/gallery",
      transformResponse: (res: { data: GalleryItem[] }) => res.data ?? [],
      providesTags: (result) => [
        { type: "GalleryItem", id: "LIST" },
        ...(result ?? []).map((item) => ({ type: "GalleryItem" as const, id: item._id })),
      ],
    }),
    getGalleryItemById: builder.query<GalleryItem, string>({
      query: (idOrSlug) => `/gallery/${encodeURIComponent(idOrSlug)}`,
      transformResponse: (res: { data: GalleryItem }) => res.data,
      providesTags: (result, _error, idOrSlug) => [{ type: "GalleryItem", id: result?._id ?? idOrSlug }],
    }),
  }),
});

export const { useGetGalleryQuery, useGetGalleryItemByIdQuery } = galleryApi;
