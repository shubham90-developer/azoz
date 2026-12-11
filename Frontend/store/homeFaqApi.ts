import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

/* ---------- Types (mirror the backend interface) ---------- */

export type Localized = { en: string; ar: string };

export interface FaqMedia {
  url: string;
  publicId: string;
}

export interface FaqQuestion {
  _id: string;
  question: Localized;
  answer: Localized;
}

export interface FaqCategory {
  _id: string;
  name: Localized;
  questions: FaqQuestion[];
}

export interface HomeFaq {
  _id: string;
  label: Localized;
  title: Localized;
  description: Localized;
  tabsLabel: Localized;
  video: {
    youtubeId: Localized;
    poster: { en: FaqMedia[]; ar: FaqMedia[] };
    introLabel: Localized;
    caption: Localized;
    playLabel: Localized;
  };
  categories: FaqCategory[];
}

/* ---------- API slice (public site only reads) ---------- */

export const homeFaqApi = createApi({
  reducerPath: "homeFaqApi",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api",
  }),
  tagTypes: ["HomeFaq"],
  endpoints: (builder) => ({
    // the public endpoint already hides hidden categories and questions
    getHomeFaq: builder.query<HomeFaq, void>({
      query: () => "/home-faq",
      transformResponse: (res: { data: HomeFaq }) => res.data,
      providesTags: ["HomeFaq"],
    }),
  }),
});

export const { useGetHomeFaqQuery } = homeFaqApi;
