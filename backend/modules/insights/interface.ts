import { Document, Types } from "mongoose";

/* ------------------------------------------------------------------ */
/*  Shared building blocks (same shapes as projects / services)        */
/* ------------------------------------------------------------------ */

export type Lang = "en" | "ar";

export interface ILocalizedString {
  en: string;
  ar: string;
}

export interface IMedia {
  url: string;
  publicId: string;
}

export interface ILocalizedMedia {
  en: IMedia[];
  ar: IMedia[];
}

/* ---------- constants (the frontend and admin use the same values) ---------- */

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

export const INSIGHT_STATUSES = ["draft", "published"] as const;
export type InsightStatus = (typeof INSIGHT_STATUSES)[number];

export const MAX_PARAGRAPHS = 30;
export const MAX_TAGS = 12;
export const MAX_RELATED = 8;
export const MAX_SMALL_CARDS = 2;

/* ------------------------------------------------------------------ */
/*  Category                                                           */
/* ------------------------------------------------------------------ */

export interface IInsightCategory extends Document {
  name: ILocalizedString;
  slug: ILocalizedString; // generated from the name when empty
  order: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/* ------------------------------------------------------------------ */
/*  Article                                                            */
/* ------------------------------------------------------------------ */

export interface IInsightAuthor {
  name: ILocalizedString;
  role: ILocalizedString;
  bio: ILocalizedString;
  avatar: ILocalizedMedia;
}

export interface IInsightQuote {
  text: ILocalizedString; // empty = the dark quote block is hidden
  by: ILocalizedString;
}

export interface IInsightBody {
  lead: ILocalizedString;
  quote: IInsightQuote;
  paragraphs: ILocalizedString[];
}

export interface IInsightPlacement {
  slot: InsightSlot; // "featured" = big tile, "small" = side tile on /blog
  tone: InsightTone; // background colour of a "small" tile
  slotOrder: number;
  showOnHome: boolean;
  homeFeatured: boolean; // the big tile of the home section (only one)
  homeOrder: number;
}

export interface IInsightSeo {
  metaTitle: ILocalizedString;
  metaDescription: ILocalizedString;
  ogTitle: ILocalizedString;
  ogDescription: ILocalizedString;
  ogImage: ILocalizedMedia;
}

export interface IInsight extends Document {
  category: Types.ObjectId;
  title: ILocalizedString;
  slug: ILocalizedString;
  summary: ILocalizedString;
  body: IInsightBody;
  tags: ILocalizedString[];
  author: IInsightAuthor;

  cardImage: ILocalizedMedia;
  coverImage: ILocalizedMedia;
  coverAlt: ILocalizedString;

  publishedAt: Date;
  readTimeMinutes: number;
  status: InsightStatus;
  order: number;
  placement: IInsightPlacement;
  relatedInsights: Types.ObjectId[];

  seo: IInsightSeo;

  createdAt: Date;
  updatedAt: Date;
}

/* ------------------------------------------------------------------ */
/*  Site content (one document: banners, headings and labels)          */
/* ------------------------------------------------------------------ */

export interface ILink {
  label: ILocalizedString;
  href: ILocalizedString;
}

export interface ISectionHeading {
  label: ILocalizedString;
  title: ILocalizedString;
  description: ILocalizedString;
}

export interface IPageBanner {
  eyebrow: ILocalizedString;
  title: ILocalizedString;
  accent: ILocalizedString;
  description: ILocalizedString;
  homeLabel: ILocalizedString;
}

export interface IInsightsContent extends Document {
  singleton: string;

  home: ISectionHeading & { viewAllButton: ILink; listCount: number };

  listing: {
    banner: IPageBanner & {
      currentLabel: ILocalizedString;
      image: ILocalizedMedia;
    };
    highlights: ISectionHeading;
    social: {
      enabled: boolean;
      platform: SocialPlatform;
      text: ILocalizedString;
      postedAt: Date;
      href: string;
    };
    promo: {
      enabled: boolean;
      title: ILocalizedString;
      imageAlt: ILocalizedString;
      href: ILocalizedString;
      image: ILocalizedMedia;
    };
    allPosts: {
      label: ILocalizedString;
      title: ILocalizedString;
      pageSize: number;
      emptyMessage: ILocalizedString;
    };
    seo: Omit<IInsightSeo, "ogImage"> & { ogImage: ILocalizedMedia };
  };

  detail: {
    banner: IPageBanner & {
      insightsLabel: ILocalizedString;
      currentLabel: ILocalizedString;
      image: ILocalizedMedia;
    };
    heading: ISectionHeading;
    sidebarCta: {
      enabled: boolean;
      badge: ILocalizedString;
      title: ILocalizedString;
      text: ILocalizedString;
      button: ILink;
      image: ILocalizedMedia;
    };
    sidebarCount: number;
    seoSuffix: ILocalizedString;
  };

  labels: {
    readTime: ILocalizedString; // must contain {minutes}
    tagsLabel: ILocalizedString;
    writtenByLabel: ILocalizedString;
    backToAllLabel: ILocalizedString;
    otherBlogsTitle: ILocalizedString;
    viewAllLabel: ILocalizedString;
    readMoreLabel: ILocalizedString;
  };

  createdAt: Date;
  updatedAt: Date;
}
