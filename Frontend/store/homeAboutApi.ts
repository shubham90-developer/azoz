import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

/* ---------- Types (mirror the backend interface) ---------- */

export type Localized = { en: string; ar: string };

export interface HomeAboutImage {
  image: { url: string; publicId: string };
  alt: Localized;
}

export type Media = { url: string; publicId: string };
export type Card = { title: Localized; text: Localized };
export type Value = Card & { icon: string };
export type Member = {
  key: string;
  name: Localized;
  role: Localized;
  photo?: Media;
  linkedin: string;
  email: string;
};
export interface AboutSections {
  seo: { title: string; description: string };
  breadcrumb: {
    eyebrow: Localized;
    title: Localized;
    accent: Localized;
    homeLabel: Localized;
    currentLabel: Localized;
    image?: Media;
  };
  overview: {
    badge: Localized;
    title: Localized;
    description: Localized;
    cards: Card[];
  };
  values: { badge: Localized; title: Localized; items: Value[] };
  team: {
    badge: Localized;
    title: Localized;
    description: Localized;
    members: Member[];
  };
}

export interface HomeAbout extends AboutSections {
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
