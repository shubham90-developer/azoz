import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

/* ---------- Types (mirror the backend interface) ---------- */

export type Lang = "en" | "ar";
export type Localized = { en: string; ar: string };

export interface BannerMedia {
  url: string;
  publicId: string;
}

export interface BannerStat {
  value: Localized;
  label: Localized;
}

export interface Banner {
  _id: string;
  eyebrow: Localized;
  titleStart: Localized;
  titleHighlight: Localized;
  titleEnd: Localized;
  description: Localized;
  cta: { label: Localized; href: Localized };
  sideNote: Localized;
  stats: BannerStat[];
  verticalText: Localized;
  order: number;
  bgImages: { en: BannerMedia[]; ar: BannerMedia[] };
  bgVideos: { en: BannerMedia[]; ar: BannerMedia[] };
}

/* ---------- API slice (public site only reads) ---------- */

export const bannerApi = createApi({
  reducerPath: "bannerApi",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api",
  }),
  tagTypes: ["Banner"],
  endpoints: (builder) => ({
    getBanners: builder.query<Banner[], void>({
      query: () => "/banners",
      transformResponse: (res: { data: Banner[] }) => res.data,
      providesTags: [{ type: "Banner", id: "LIST" }],
    }),
  }),
});

export const { useGetBannersQuery } = bannerApi;
