import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { useLang } from "./useLang";

export type Localized = { en: string; ar: string };
export type SiteLink = { label: Localized; href: string };
export type ServiceCard = {
  label: Localized;
  tag: Localized;
  href: string;
  image: string;
};
type Media = { url: string };
type TextKey =
  | "companyName"
  | "address"
  | "footerDescription"
  | "copyright"
  | "footerQuickLinksTitle"
  | "footerServicesTitle"
  | "footerContactTitle"
  | "whatsappCta"
  | "footerHeading"
  | "quoteLabel"
  | "catalogueLabel"
  | "menuEyebrow"
  | "menuTitle"
  | "menuText"
  | "menuCta"
  | "viewAllText";

export type SiteSettings = Record<TextKey, Localized> & {
  phone: string;
  alternatePhone: string;
  email: string;
  whatsapp: string;
  googleMapsUrl: string;
  quoteUrl: string;
  catalogueUrl: string;
  socials: Record<
    "instagram" | "facebook" | "youtube" | "linkedin" | "x" | "pinterest",
    string
  >;
  navLinks: SiteLink[];
  quickLinks: SiteLink[];
  serviceLinks: SiteLink[];
  bottomLinks: SiteLink[];
  serviceCards: ServiceCard[];
  logo: Media;
  footerLogo: Media; // used as the Arabic logo
  favicon: Media;
};

export const siteSettingsApi = createApi({
  reducerPath: "siteSettingsApi",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api",
  }),
  endpoints: (builder) => ({
    getSiteSettings: builder.query<SiteSettings, void>({
      query: () => "/settings",
      transformResponse: (res: { data: SiteSettings }) => res.data,
    }),
  }),
});

export const { useGetSiteSettingsQuery } = siteSettingsApi;

// Settings plus a helper that returns the text of the active language
export const useSite = () => {
  const lang = useLang();
  const { data } = useGetSiteSettingsQuery();
  // older saved values can contain HTML from the previous admin editor
  const tr = (v?: Localized) =>
    (v?.[lang] || v?.en || "")
      .replace(/<[^>]*>/g, "")
      .replace(/&amp;/g, "&")
      .replace(/&nbsp;/g, " ");
  return { site: data, tr, lang };
};

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;
export const mapHref = (url: string, address: string) =>
  url ||
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
