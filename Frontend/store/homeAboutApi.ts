import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

/* ---------- Types (mirror the backend interface) ---------- */

export type Localized = { en: string; ar: string };

export interface HomeAboutImage {
  image: { url: string; publicId: string };
  alt: Localized;
}

export interface HomeAbout {
  _id: string;
  badge: Localized;
  title: Localized;
  paragraphs: Localized[];
  chips: Localized[];
  experience: { value: Localized; label: Localized };
  primaryButton: { label: Localized; href: string };
  secondaryButton: { label: Localized; href: string };
  images: HomeAboutImage[];
}

/* ---------- API slice (public site only reads) ---------- */

export const homeAboutApi = createApi({
  reducerPath: "homeAboutApi",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api",
  }),
  tagTypes: ["HomeAbout"],
  endpoints: (builder) => ({
    getHomeAbout: builder.query<HomeAbout, void>({
      query: () => "/home-about",
      transformResponse: (res: { data: HomeAbout }) => res.data,
      providesTags: ["HomeAbout"],
    }),
  }),
});

export const { useGetHomeAboutQuery } = homeAboutApi;
