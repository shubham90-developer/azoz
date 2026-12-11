import { Document, Types } from "mongoose";

/* ────────────────────────────────────────────────────────────────────────────
   Basic shapes (defined here so this module does not depend on any other module)
   ──────────────────────────────────────────────────────────────────────────── */

export type Lang = "en" | "ar";

export interface ILocalizedString {
  en: string;
  ar: string;
}

export interface IMedia {
  url: string;
  publicId: string;
}

// One list of files per language (a slot can hold several files)
export interface ILocalizedMedia {
  en: IMedia[];
  ar: IMedia[];
}

// A button / link. Label and href are both localized
export interface ILink {
  label: ILocalizedString;
  href: ILocalizedString;
}

/* ────────────────────────────────────────────────────────────────────────────
   Shared building blocks
   ──────────────────────────────────────────────────────────────────────────── */

// Hero banner at the top of a page (components/BreadcrumbBanner.tsx)
export interface IPageBanner {
  eyebrow: ILocalizedString; // "NEWS, IDEAS & INSPIRATION"
  title: ILocalizedString; // "Explore Our "
  accent: ILocalizedString; // "Insights"  (highlighted second line)
  description: ILocalizedString; // optional short paragraph under the heading
  homeLabel: ILocalizedString; // breadcrumb "Home"
  image: ILocalizedMedia; // background picture
}

export interface IInsightsSeo {
  metaTitle: ILocalizedString;
  metaDescription: ILocalizedString;
  ogTitle: ILocalizedString;
  ogDescription: ILocalizedString;
  ogImage: ILocalizedMedia;
}

// A "small header": red line + label, big title, optional paragraph
export interface ISectionHeading {
  label: ILocalizedString; // "Keep In Touch"
  title: ILocalizedString; // "Latest Updates From Our Team"
  description: ILocalizedString; // "The latest news, updates and milestones..."
}

/* ────────────────────────────────────────────────────────────────────────────
   INSIGHTS CONTENT  –  one document for the whole site (singleton)
   Every fixed word on the home section, the /blog page and the article page.
   ──────────────────────────────────────────────────────────────────────────── */

// Home page section (pages/Blog.tsx)
export interface IInsightsHome extends ISectionHeading {
  viewAllButton: ILink; // "View All Insights" -> /blog
  listCount: number; // how many articles appear in the numbered list (default 3)
}

// /blog page – breadcrumb banner
export interface IInsightsListingBanner extends IPageBanner {
  currentLabel: ILocalizedString; // breadcrumb "Insights"
}

// /blog page – Instagram-style strip under the featured card
export type SocialPlatform =
  | "instagram"
  | "facebook"
  | "linkedin"
  | "youtube"
  | "x"
  | "tiktok";

export interface IInsightsSocialStrip {
  enabled: boolean;
  platform: SocialPlatform; // decides the icon
  text: ILocalizedString;
  postedAt: Date; // the site shows it as "5 months ago"
  href: string; // same link in both languages
}

// /blog page – picture banner in the right column ("A safer, smarter tomorrow together.")
export interface IInsightsPromoBanner {
  enabled: boolean;
  title: ILocalizedString;
  image: ILocalizedMedia;
  imageAlt: ILocalizedString;
  href: ILocalizedString;
}

// /blog page – "All insights" grid heading + paging
export interface IInsightsAllPosts {
  label: ILocalizedString; // "More from our team"
  title: ILocalizedString; // "All insights"
  pageSize: number; // cards per page
  emptyMessage: ILocalizedString; // shown when there are no articles
}

// Words reused on cards and article pages
export interface IInsightsLabels {
  // use {minutes} as the placeholder: "{minutes} min read"
  readTime: ILocalizedString;
  tagsLabel: ILocalizedString; // "Tags:"
  writtenByLabel: ILocalizedString; // "Written by"
  backToAllLabel: ILocalizedString; // "Back to all blogs"
  otherBlogsTitle: ILocalizedString; // "Other blogs"
  viewAllLabel: ILocalizedString; // "View all"
  readMoreLabel: ILocalizedString; // screen-reader text for the arrow buttons
}

// Article page – breadcrumb banner
export interface IInsightsDetailBanner extends IPageBanner {
  insightsLabel: ILocalizedString; // breadcrumb "Insights"
  currentLabel: ILocalizedString; // breadcrumb "Article Details"
}

// Article page – sidebar call-to-action card ("Free quote ...")
export interface IInsightsSidebarCta {
  enabled: boolean;
  badge: ILocalizedString; // "Free quote"
  title: ILocalizedString;
  text: ILocalizedString;
  button: ILink; // "Get a Free Quote" -> /contact
  image: ILocalizedMedia;
}

export interface IInsightsDetailPage {
  banner: IInsightsDetailBanner;
  heading: ISectionHeading; // "Keep In Touch" / "Latest Updates From Our Team"
  sidebarCta: IInsightsSidebarCta;
  sidebarCount: number; // how many "other blogs" the sidebar lists (default 4)
  seoSuffix: ILocalizedString; // added after the article title: " | ALTHARWANEYA ..."
}

export interface IInsightsListingPage {
  banner: IInsightsListingBanner;
  highlights: ISectionHeading; // header above the bento grid
  social: IInsightsSocialStrip;
  promo: IInsightsPromoBanner;
  allPosts: IInsightsAllPosts;
  seo: IInsightsSeo;
}

export interface IInsightsContent extends Document {
  singleton: string;
  home: IInsightsHome;
  listing: IInsightsListingPage;
  detail: IInsightsDetailPage;
  labels: IInsightsLabels;
  createdAt: Date;
  updatedAt: Date;
}

/* ────────────────────────────────────────────────────────────────────────────
   CATEGORY  –  "Press release", "Company news", "Facts", "Insights", "Team", "Training"
   ──────────────────────────────────────────────────────────────────────────── */

export interface IInsightCategory extends Document {
  name: ILocalizedString;
  slug: ILocalizedString;
  order: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/* ────────────────────────────────────────────────────────────────────────────
   INSIGHT (article)  –  one document per article
   Feeds: home section, /blog bento + grid, article page and its sidebar.
   ──────────────────────────────────────────────────────────────────────────── */

export type InsightStatus = "draft" | "published";

// Background colour of the small dark cards on /blog
export const INSIGHT_TONES = ["navy", "slate-dark", "slate", "blue"] as const;
export type InsightTone = (typeof INSIGHT_TONES)[number];

// Where the article appears on /blog
//  featured : the large white card (only one article can hold this)
//  small    : the two dark square cards
//  none     : only in the "All insights" grid
export const INSIGHT_SLOTS = ["none", "featured", "small"] as const;
export type InsightSlot = (typeof INSIGHT_SLOTS)[number];

export interface IInsightAuthor {
  name: ILocalizedString; // "Admin"
  role: ILocalizedString; // "Editorial team"
  bio: ILocalizedString; // text in the "Written by" box
  avatar: ILocalizedMedia; // optional; the site shows the first letter when empty
}

export interface IInsightQuote {
  text: ILocalizedString; // leave empty to hide the dark quote block
  by: ILocalizedString; // "Managing Director"
}

export interface IInsightBody {
  lead: ILocalizedString; // first, larger paragraph
  quote: IInsightQuote; // dark pull-quote after the lead
  paragraphs: ILocalizedString[]; // the rest of the article
}

export interface IInsightPlacement {
  // /blog bento grid
  slot: InsightSlot;
  tone: InsightTone; // only used when slot = "small"
  slotOrder: number; // order among the small cards
  // home page
  showOnHome: boolean;
  homeFeatured: boolean; // the big picture card; only one article can hold this
  homeOrder: number;
}

export interface IInsight extends Document {
  category: Types.ObjectId; // -> InsightCategory
  title: ILocalizedString;
  slug: ILocalizedString;
  summary: ILocalizedString; // card text
  body: IInsightBody;
  tags: ILocalizedString[];
  author: IInsightAuthor;

  cardImage: ILocalizedMedia; // cards, sidebar thumbnails, home list
  coverImage: ILocalizedMedia; // large picture on the article page
  coverAlt: ILocalizedString;

  publishedAt: Date;
  readTimeMinutes: number;
  status: InsightStatus;
  order: number;
  placement: IInsightPlacement;

  // "Other blogs" sidebar; empty = the latest other published articles
  relatedInsights: Types.ObjectId[];

  seo: IInsightsSeo;

  createdAt: Date;
  updatedAt: Date;
}

export const MAX_PARAGRAPHS = 30;
export const MAX_TAGS = 12;
export const MAX_RELATED = 8;
export const MAX_SMALL_CARDS = 2;
