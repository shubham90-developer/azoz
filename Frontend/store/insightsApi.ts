import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
export type Localized = { en: string; ar: string };
export type LocalizedMedia = {
  en: { url: string; publicId: string }[];
  ar: { url: string; publicId: string }[];
};
/* ---------- Constants (same values as the backend) ---------- */

export const INSIGHT_SLOTS = ["none", "featured", "small"] as const;
export type InsightSlot = (typeof INSIGHT_SLOTS)[number];

export const INSIGHT_TONES = ["navy", "slate-dark", "slate", "blue"] as const;
export type InsightTone = (typeof INSIGHT_TONES)[number];

export const SOCIAL_PLATFORMS = [
  "instagram",
  "facebook",
  "linkedin",
  "youtube",
  "x",
  "tiktok",
] as const;
export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];

export type InsightStatus = "draft" | "published";

export const MAX_PARAGRAPHS = 30;
export const MAX_TAGS = 12;
export const MAX_RELATED = 8;
export const MAX_SMALL_CARDS = 2;

/* ---------- Shared shapes ---------- */

export interface Link {
  label: Localized;
  href: Localized;
}

export interface SectionHeading {
  label: Localized;
  title: Localized;
  description: Localized;
}

export interface PageBannerText {
  eyebrow: Localized;
  title: Localized;
  accent: Localized;
  description: Localized;
  homeLabel: Localized;
}

export interface SeoText {
  metaTitle: Localized;
  metaDescription: Localized;
  ogTitle: Localized;
  ogDescription: Localized;
}

/* ---------- Site content: banners, headings and labels ---------- */

export interface InsightsHomeText extends SectionHeading {
  viewAllButton: Link;
  listCount: number;
}

export interface ListingBannerText extends PageBannerText {
  currentLabel: Localized;
}

export interface SocialStripText {
  enabled: boolean;
  platform: SocialPlatform;
  text: Localized;
  postedAt: string; // ISO date
  href: string;
}

export interface PromoText {
  enabled: boolean;
  title: Localized;
  imageAlt: Localized;
  href: Localized;
}

export interface AllPostsText {
  label: Localized;
  title: Localized;
  pageSize: number;
  emptyMessage: Localized;
}

export interface ListingText {
  banner: ListingBannerText;
  highlights: SectionHeading;
  social: SocialStripText;
  promo: PromoText;
  allPosts: AllPostsText;
  seo: SeoText;
}

export interface DetailBannerText extends PageBannerText {
  insightsLabel: Localized;
  currentLabel: Localized;
}

export interface SidebarCtaText {
  enabled: boolean;
  badge: Localized;
  title: Localized;
  text: Localized;
  button: Link;
}

export interface DetailText {
  banner: DetailBannerText;
  heading: SectionHeading;
  sidebarCta: SidebarCtaText;
  sidebarCount: number;
  seoSuffix: Localized;
}

export interface InsightsLabels {
  readTime: Localized; // must contain {minutes}
  tagsLabel: Localized;
  writtenByLabel: Localized;
  backToAllLabel: Localized;
  otherBlogsTitle: Localized;
  viewAllLabel: Localized;
  readMoreLabel: Localized;
}

/** Text of the site content. The first save needs all four sections; later saves can send only some. */
export interface InsightsContentText {
  home: InsightsHomeText;
  listing: ListingText;
  detail: DetailText;
  labels: InsightsLabels;
}

/** Site content as returned by the API (text plus the uploaded images). */
export interface InsightsContent {
  _id: string;
  home: InsightsHomeText;
  listing: Omit<ListingText, "banner" | "promo" | "seo"> & {
    banner: ListingBannerText & { image: LocalizedMedia };
    promo: PromoText & { image: LocalizedMedia };
    seo: SeoText & { ogImage: LocalizedMedia };
  };
  detail: Omit<DetailText, "banner" | "sidebarCta"> & {
    banner: DetailBannerText & { image: LocalizedMedia };
    sidebarCta: SidebarCtaText & { image: LocalizedMedia };
  };
  labels: InsightsLabels;
  createdAt: string;
  updatedAt: string;
}

/** Multer field names of PATCH /insights/content */
export interface InsightsContentFiles {
  listingBannerImageEn?: File;
  listingBannerImageAr?: File;
  promoImageEn?: File;
  promoImageAr?: File;
  listingSeoImageEn?: File;
  listingSeoImageAr?: File;
  detailBannerImageEn?: File;
  detailBannerImageAr?: File;
  sidebarCtaImageEn?: File;
  sidebarCtaImageAr?: File;
}

/* ---------- Categories ---------- */

export interface InsightCategory {
  _id: string;
  name: Localized;
  slug: Localized;
  order: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryText {
  name: Localized;
  slug?: Localized; // generated from the name when empty
  order?: number;
  active?: boolean;
}

/** What the API puts in `category` when it is populated */
export interface InsightCategoryRef {
  _id: string;
  name: Localized;
  slug: Localized;
}

/* ---------- Insights (articles) ---------- */

export interface InsightAuthorText {
  name: Localized;
  role: Localized;
  bio: Localized;
}

export interface InsightQuote {
  text: Localized; // leave empty to hide the dark quote block
  by: Localized;
}

export interface InsightBody {
  lead: Localized;
  quote: InsightQuote;
  paragraphs: Localized[];
}

export interface InsightPlacement {
  slot: InsightSlot;
  tone: InsightTone;
  slotOrder: number;
  showOnHome: boolean;
  homeFeatured: boolean;
  homeOrder: number;
}

/** Article as returned by the admin API. Dates arrive as ISO strings. */
export interface Insight {
  _id: string;
  /** an id, or { _id, name, slug } in the admin list */
  category: string | InsightCategoryRef;
  title: Localized;
  slug: Localized;
  summary: Localized;
  body: InsightBody;
  tags: Localized[];
  author: InsightAuthorText & { avatar: LocalizedMedia };

  cardImage: LocalizedMedia;
  coverImage: LocalizedMedia;
  coverAlt: Localized;

  publishedAt: string;
  readTimeMinutes: number;
  status: InsightStatus;
  order: number;
  placement: InsightPlacement;
  relatedInsights: string[];

  seo: SeoText & { ogImage: LocalizedMedia };

  createdAt: string;
  updatedAt: string;
}

/** Text part of an article (what the form edits). Images travel as files. */
export interface InsightText {
  category: string;
  title: Localized;
  slug?: Localized; // generated from the title when empty
  summary: Localized;
  body: InsightBody;
  tags?: Localized[];
  author?: InsightAuthorText;
  coverAlt?: Localized;
  publishedAt?: string;
  readTimeMinutes?: number;
  status?: InsightStatus;
  order?: number;
  placement?: InsightPlacement;
  relatedInsights?: string[];
  seo?: SeoText;
}

/** Multer field names accepted by POST / PATCH /insights */
export interface InsightFiles {
  cardImageEn?: File;
  cardImageAr?: File;
  coverImageEn?: File;
  coverImageAr?: File;
  authorAvatarEn?: File;
  authorAvatarAr?: File;
  seoImageEn?: File;
  seoImageAr?: File;
}

export type InsightCard = Pick<
  Insight,
  | "_id"
  | "category"
  | "title"
  | "slug"
  | "summary"
  | "cardImage"
  | "coverAlt"
  | "publishedAt"
  | "readTimeMinutes"
  | "placement"
>;
export type InsightDetail = Insight & { related: InsightCard[] };
export type InsightList = {
  items: InsightCard[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};
export const insightsApi = createApi({
  reducerPath: "insightsApi",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api",
  }),
  endpoints: (b) => ({
    getInsightsContent: b.query<InsightsContent | null, void>({
      query: () => "/insights/content",
      transformResponse: (r: { data: InsightsContent | null }) => r.data,
    }),
    getInsightsHome: b.query<
      { featured: InsightCard | null; list: InsightCard[] },
      void
    >({
      query: () => "/insights/home",
      transformResponse: (r: {
        data: { featured: InsightCard | null; list: InsightCard[] };
      }) => r.data,
    }),
    getInsightsHighlights: b.query<
      { featured: InsightCard | null; small: InsightCard[] },
      void
    >({
      query: () => "/insights/highlights",
      transformResponse: (r: {
        data: { featured: InsightCard | null; small: InsightCard[] };
      }) => r.data,
    }),
    getInsights: b.query<
      InsightList,
      { page: number; limit?: number; category?: string }
    >({
      query: (params) => ({ url: "/insights", params }),
      transformResponse: (r: { data: InsightList }) => r.data,
    }),
    getInsight: b.query<InsightDetail, string>({
      query: (id) => `/insights/${encodeURIComponent(id)}`,
      transformResponse: (r: { data: InsightDetail }) => r.data,
    }),
    getInsightCategories: b.query<InsightCategory[], void>({
      query: () => "/insights/categories",
      transformResponse: (r: { data: InsightCategory[] }) => r.data,
    }),
  }),
});
export const {
  useGetInsightsContentQuery,
  useGetInsightsHomeQuery,
  useGetInsightsHighlightsQuery,
  useGetInsightsQuery,
  useGetInsightQuery,
  useGetInsightCategoriesQuery,
} = insightsApi;

export type Lang = "en" | "ar";
export const text = (v: Localized | undefined | null, l: Lang) =>
  v?.[l] || v?.en || "";
export const image = (
  v: LocalizedMedia | undefined,
  l: Lang,
  fallback = "/img/blog/1.webp",
) => v?.[l]?.[0]?.url || v?.en?.[0]?.url || fallback;
export const date = (v: string, l: Lang) =>
  new Date(v).toLocaleDateString(l === "ar" ? "ar-AE" : "en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
export const readTime = (
  n: number,
  labels: InsightsLabels | undefined,
  l: Lang,
) => {
  const t = text(labels?.readTime, l);
  return (
    t.includes("{minutes}")
      ? t
      : l === "ar"
        ? "{minutes} دقائق قراءة"
        : "{minutes} min read"
  ).replace("{minutes}", String(n));
};
export const href = (p: InsightCard, l: Lang) =>
  `/blog/${encodeURIComponent(text(p.slug, l) || "article")}/${p._id}`;
export const card = (p: InsightCard, l: Lang, labels?: InsightsLabels) => ({
  id: p._id,
  title: text(p.title, l),
  category:
    typeof p.category === "object" && p.category
      ? text(p.category.name, l)
      : "",
  summary: text(p.summary, l),
  excerpt: text(p.summary, l),
  tag:
    typeof p.category === "object" && p.category
      ? text(p.category.name, l)
      : "",
  date: date(p.publishedAt, l),
  readTime: readTime(p.readTimeMinutes, labels, l),
  image: image(p.cardImage, l),
  img: image(p.cardImage, l, ""),
  href: href(p, l),
  bg: (
    {
      navy: "bg-[#0a1f5c]",
      "slate-dark": "bg-slate-800",
      slate: "bg-slate-600",
      blue: "bg-blue-700",
    } as const
  )[p.placement.tone],
});
export const relative = (v: string, l: Lang) => {
  const days = Math.round((new Date(v).getTime() - Date.now()) / 86400000);
  const f = new Intl.RelativeTimeFormat(l === "ar" ? "ar" : "en", {
    numeric: "auto",
  });
  return Math.abs(days) >= 30
    ? f.format(Math.round(days / 30), "month")
    : f.format(days, "day");
};
