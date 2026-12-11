import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

/* ---------- Types (mirror backend/modules/services/interface.ts) ---------- */
// The public endpoints are called with ?lang=en|ar, so the backend already
// flattens every { en, ar } pair into a plain string (and falls back to
// English when an Arabic value or image is missing).

export type Lang = "en" | "ar";

export interface ServiceMedia {
  url: string;
  publicId: string;
}

// Keep in sync with SERVICE_ICONS in the backend
export type ServiceIcon =
  | "landmark"
  | "building"
  | "library"
  | "anchor"
  | "mountain"
  | "sprout"
  | "waves"
  | "layout-grid"
  | "volume"
  | "piggy-bank"
  | "paintbrush"
  | "repeat"
  | "search"
  | "clipboard-list"
  | "award"
  | "globe"
  | "settings"
  | "shield-check"
  | "clock"
  | "wrench"
  | "star";

export interface ServiceCard {
  title: string;
  tagline: string;
  description: string;
  icon: ServiceIcon;
}

// GET /services?lang=xx
export interface ServiceListItem {
  _id: string;
  slug: string;
  order: number;
  card: ServiceCard;
  cardImage: ServiceMedia[];
}

export interface ServiceHero {
  eyebrow: string;
  heading: string;
  paragraph: string;
  contactButtonLabel: string;
  contactButtonHref: string;
  phone: string;
}

export interface ServiceOverview {
  heading: string;
  paragraphs: string[];
}

export interface ServiceWhatIs {
  heading: string;
  text: string;
  applications: string[];
}

export interface ServiceSystemType {
  _id?: string;
  heading: string;
  name: string;
  text: string;
  featuresLabel: string;
  features: string[];
}

export interface ServiceIconItem {
  _id?: string;
  icon: ServiceIcon;
  title: string;
  text: string;
}

export interface ServiceBenefits {
  heading: string;
  items: ServiceIconItem[];
}

export interface ServicePlaces {
  label: string;
  heading: string;
  places: string[];
}

export interface ServiceWhyChooseUs {
  label: string;
  heading: string;
  items: ServiceIconItem[];
}

export interface ServiceFaqItem {
  _id?: string;
  question: string;
  answer: string;
}

export interface ServiceFaq {
  label: string;
  heading: string;
  description: string;
  items: ServiceFaqItem[];
}

export interface ServiceSeo {
  metaTitle: string;
  metaDescription: string;
}

export interface ServiceOverviewPhoto {
  _id?: string;
  image: ServiceMedia[];
  alt: string;
}

// GET /services/:id?lang=xx
export interface ServiceDetail {
  _id: string;
  slug: string;
  order: number;
  isActive: boolean;
  card: ServiceCard;
  hero: ServiceHero;
  overview: ServiceOverview;
  whatIs: ServiceWhatIs;
  systemTypes: ServiceSystemType[];
  benefits: ServiceBenefits;
  places: ServicePlaces;
  whyChooseUs: ServiceWhyChooseUs;
  faq: ServiceFaq;
  seo: ServiceSeo;
  cardImage: ServiceMedia[];
  heroImage: ServiceMedia[];
  overviewPhotos: ServiceOverviewPhoto[];
  seoImage: ServiceMedia[];
}

/* ---------- API slice (public site only reads) ---------- */

export const servicesApi = createApi({
  reducerPath: "servicesApi",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api",
  }),
  tagTypes: ["Service"],
  endpoints: (builder) => ({
    // Cards for /services. The language is part of the cache key, so EN and AR
    // are cached separately and switching back is instant.
    getServices: builder.query<ServiceListItem[], Lang>({
      query: (lang) => ({ url: "/services", params: { lang } }),
      transformResponse: (res: { data: ServiceListItem[] }) => res.data ?? [],
      providesTags: (result) => [
        { type: "Service", id: "LIST" },
        ...(result ?? []).map((s) => ({ type: "Service" as const, id: s._id })),
      ],
    }),

    // Full detail page
    getServiceById: builder.query<ServiceDetail, { id: string; lang: Lang }>({
      query: ({ id, lang }) => ({
        url: `/services/${encodeURIComponent(id)}`,
        params: { lang },
      }),
      transformResponse: (res: { data: ServiceDetail }) => res.data,
      providesTags: (_result, _error, { id }) => [{ type: "Service", id }],
    }),
  }),
});

export const { useGetServicesQuery, useGetServiceByIdQuery } = servicesApi;
