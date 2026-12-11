import { Schema, model } from "mongoose";
import {
  INSIGHT_SLOTS,
  INSIGHT_TONES,
  MAX_PARAGRAPHS,
  MAX_RELATED,
  MAX_TAGS,
} from "./interface";
import type { IInsight, IInsightCategory, IInsightsContent } from "./interface";

/* ───────────── reusable pieces ───────────── */

// Required in both languages
const localized = {
  en: { type: String, required: true, trim: true },
  ar: { type: String, required: true, trim: true },
};

// Optional in both languages (empty string allowed)
const localizedOptional = {
  en: { type: String, default: "", trim: true },
  ar: { type: String, default: "", trim: true },
};

const mediaSchema = new Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: "" },
  },
  { _id: false },
);

const localizedMedia = {
  en: { type: [mediaSchema], default: [] },
  ar: { type: [mediaSchema], default: [] },
};

const link = {
  label: localizedOptional,
  href: localizedOptional,
};

const maxLength = (max: number, label: string) => ({
  validator: (v: unknown[]) => v.length <= max,
  message: `At most ${max} ${label}`,
});

const seo = {
  metaTitle: localizedOptional,
  metaDescription: localizedOptional,
  ogTitle: localizedOptional,
  ogDescription: localizedOptional,
  ogImage: localizedMedia,
};

// a section header: red line + label, big title, paragraph
const sectionHeading = {
  label: localizedOptional,
  title: localizedOptional,
  description: localizedOptional,
};

// a breadcrumb banner
const pageBanner = {
  eyebrow: localizedOptional,
  title: localizedOptional,
  accent: localizedOptional,
  description: localizedOptional,
  homeLabel: localizedOptional,
  image: localizedMedia,
};

/* ───────────── singleton: every fixed word on the insights pages ───────────── */

const insightsContentSchema = new Schema<IInsightsContent>(
  {
    singleton: { type: String, unique: true, default: "insights-content" },

    // home page section
    home: {
      ...sectionHeading,
      viewAllButton: link,
      listCount: { type: Number, default: 3, min: 1, max: 6 },
    },

    // /blog
    listing: {
      banner: {
        ...pageBanner,
        currentLabel: localizedOptional,
      },
      highlights: sectionHeading,
      social: {
        enabled: { type: Boolean, default: true },
        platform: {
          type: String,
          enum: ["instagram", "facebook", "linkedin", "youtube", "x", "tiktok"],
          default: "instagram",
        },
        text: localizedOptional,
        postedAt: { type: Date, default: Date.now },
        href: { type: String, default: "", trim: true },
      },
      promo: {
        enabled: { type: Boolean, default: true },
        title: localizedOptional,
        image: localizedMedia,
        imageAlt: localizedOptional,
        href: localizedOptional,
      },
      allPosts: {
        label: localizedOptional,
        title: localizedOptional,
        pageSize: { type: Number, default: 6, min: 3, max: 48 },
        emptyMessage: localizedOptional,
      },
      seo,
    },

    // /blog/[title]/[id]
    detail: {
      banner: {
        ...pageBanner,
        insightsLabel: localizedOptional,
        currentLabel: localizedOptional,
      },
      heading: sectionHeading,
      sidebarCta: {
        enabled: { type: Boolean, default: true },
        badge: localizedOptional,
        title: localizedOptional,
        text: localizedOptional,
        button: link,
        image: localizedMedia,
      },
      sidebarCount: { type: Number, default: 4, min: 1, max: 10 },
      seoSuffix: localizedOptional,
    },

    // words reused on cards and article pages
    labels: {
      readTime: localizedOptional, // "{minutes} min read"
      tagsLabel: localizedOptional,
      writtenByLabel: localizedOptional,
      backToAllLabel: localizedOptional,
      otherBlogsTitle: localizedOptional,
      viewAllLabel: localizedOptional,
      readMoreLabel: localizedOptional,
    },
  },
  { timestamps: true },
);

export const InsightsContent = model<IInsightsContent>(
  "InsightsContent",
  insightsContentSchema,
);

/* ───────────── category ───────────── */

const categorySchema = new Schema<IInsightCategory>(
  {
    name: localized,
    slug: localizedOptional,
    order: { type: Number, default: 0, min: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

categorySchema.index({ order: 1 });

export const InsightCategory = model<IInsightCategory>(
  "InsightCategory",
  categorySchema,
);

/* ───────────── insight (article) ───────────── */

const insightSchema = new Schema<IInsight>(
  {
    category: {
      type: Schema.Types.ObjectId,
      ref: "InsightCategory",
      required: true,
    },
    title: localized,
    slug: localizedOptional,
    summary: localized,

    body: {
      lead: localized,
      quote: {
        text: localizedOptional,
        by: localizedOptional,
      },
      paragraphs: {
        type: [localized],
        default: [],
        validate: maxLength(MAX_PARAGRAPHS, "paragraphs"),
      },
    },

    tags: {
      type: [localized],
      default: [],
      validate: maxLength(MAX_TAGS, "tags"),
    },

    author: {
      name: localizedOptional,
      role: localizedOptional,
      bio: localizedOptional,
      avatar: localizedMedia,
    },

    cardImage: localizedMedia,
    coverImage: localizedMedia,
    coverAlt: localizedOptional,

    publishedAt: { type: Date, default: Date.now },
    readTimeMinutes: { type: Number, default: 3, min: 1, max: 120 },
    status: { type: String, enum: ["draft", "published"], default: "draft" },
    order: { type: Number, default: 0, min: 0 },

    placement: {
      slot: { type: String, enum: INSIGHT_SLOTS, default: "none" },
      tone: { type: String, enum: INSIGHT_TONES, default: "navy" },
      slotOrder: { type: Number, default: 0, min: 0 },
      showOnHome: { type: Boolean, default: false },
      homeFeatured: { type: Boolean, default: false },
      homeOrder: { type: Number, default: 0, min: 0 },
    },

    relatedInsights: {
      type: [{ type: Schema.Types.ObjectId, ref: "Insight" }],
      default: [],
      validate: maxLength(MAX_RELATED, "related articles"),
    },

    seo,
  },
  { timestamps: true },
);

// newest published articles first
insightSchema.index({ status: 1, publishedAt: -1 });
insightSchema.index({ category: 1 });
insightSchema.index({ "placement.slot": 1, "placement.slotOrder": 1 });
insightSchema.index({ "placement.showOnHome": 1, "placement.homeOrder": 1 });

// a slug must be unique per language, but empty slugs are ignored
const notEmpty = { $type: "string", $gt: "" } as const;
insightSchema.index(
  { "slug.en": 1 },
  { unique: true, partialFilterExpression: { "slug.en": notEmpty } },
);
insightSchema.index(
  { "slug.ar": 1 },
  { unique: true, partialFilterExpression: { "slug.ar": notEmpty } },
);

export const Insight = model<IInsight>("Insight", insightSchema);
