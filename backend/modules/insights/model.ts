import { Schema, model } from "mongoose";
import {
  INSIGHT_SLOTS,
  INSIGHT_STATUSES,
  INSIGHT_TONES,
  SOCIAL_PLATFORMS,
  type IInsight,
  type IInsightCategory,
  type IInsightsContent,
} from "./interface";

/* ---------- reusable pieces ---------- */

// Text may be empty while an article is a draft (title / summary / lead are
// enforced by the validation layer, not by the database).
const localized = {
  en: { type: String, trim: true, default: "" },
  ar: { type: String, trim: true, default: "" },
};

// Required in both languages
const localizedRequired = {
  en: { type: String, required: true, trim: true },
  ar: { type: String, required: true, trim: true },
};

const localizedSchema = new Schema(localized, { _id: false });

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

const headingShape = {
  label: localized,
  title: localized,
  description: localized,
};

const bannerShape = {
  eyebrow: localized,
  title: localized,
  accent: localized,
  description: localized,
  homeLabel: localized,
};

const linkShape = { label: localized, href: localized };

const seoShape = {
  metaTitle: localized,
  metaDescription: localized,
  ogTitle: localized,
  ogDescription: localized,
  ogImage: localizedMedia,
};

/* ---------- category ---------- */

const categorySchema = new Schema<IInsightCategory>(
  {
    name: localizedRequired,
    slug: localized,
    order: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

categorySchema.index({ active: 1, order: 1 });

export const InsightCategory = model<IInsightCategory>(
  "InsightCategory",
  categorySchema,
);

/* ---------- article ---------- */

const insightSchema = new Schema<IInsight>(
  {
    category: {
      type: Schema.Types.ObjectId,
      ref: "InsightCategory",
      required: true,
    },

    title: localizedRequired,
    slug: localized,
    summary: localizedRequired,

    body: {
      lead: localizedRequired,
      quote: { text: localized, by: localized },
      paragraphs: { type: [localizedSchema], default: [] },
    },

    tags: { type: [localizedSchema], default: [] },

    author: {
      name: localized,
      role: localized,
      bio: localized,
      avatar: localizedMedia,
    },

    cardImage: localizedMedia, // tile on /blog and the home section
    coverImage: localizedMedia, // big image on the article page
    coverAlt: localized,

    publishedAt: { type: Date, default: Date.now },
    readTimeMinutes: { type: Number, default: 3, min: 1, max: 120 },
    status: { type: String, enum: INSIGHT_STATUSES, default: "draft" },
    order: { type: Number, default: 0 },

    placement: {
      slot: { type: String, enum: INSIGHT_SLOTS, default: "none" },
      tone: { type: String, enum: INSIGHT_TONES, default: "navy" },
      slotOrder: { type: Number, default: 0 },
      showOnHome: { type: Boolean, default: false },
      homeFeatured: { type: Boolean, default: false },
      homeOrder: { type: Number, default: 0 },
    },

    relatedInsights: [{ type: Schema.Types.ObjectId, ref: "Insight" }],

    seo: seoShape,
  },
  { timestamps: true },
);

insightSchema.index({ status: 1, publishedAt: -1 });
insightSchema.index({ category: 1, status: 1, publishedAt: -1 });
insightSchema.index({ "placement.slot": 1, "placement.slotOrder": 1 });
insightSchema.index({ "placement.showOnHome": 1, "placement.homeOrder": 1 });

export const Insight = model<IInsight>("Insight", insightSchema);

/* ---------- site content (single document) ---------- */

const contentSchema = new Schema<IInsightsContent>(
  {
    singleton: { type: String, required: true, unique: true },

    home: {
      ...headingShape,
      viewAllButton: linkShape,
      listCount: { type: Number, default: 3, min: 1, max: 6 },
    },

    listing: {
      banner: {
        ...bannerShape,
        currentLabel: localized,
        image: localizedMedia,
      },
      highlights: headingShape,
      social: {
        enabled: { type: Boolean, default: true },
        platform: {
          type: String,
          enum: SOCIAL_PLATFORMS,
          default: "instagram",
        },
        text: localized,
        postedAt: { type: Date, default: Date.now },
        href: { type: String, trim: true, default: "" },
      },
      promo: {
        enabled: { type: Boolean, default: true },
        title: localized,
        imageAlt: localized,
        href: localized,
        image: localizedMedia,
      },
      allPosts: {
        label: localized,
        title: localized,
        pageSize: { type: Number, default: 6, min: 3, max: 48 },
        emptyMessage: localized,
      },
      seo: seoShape,
    },

    detail: {
      banner: {
        ...bannerShape,
        insightsLabel: localized,
        currentLabel: localized,
        image: localizedMedia,
      },
      heading: headingShape,
      sidebarCta: {
        enabled: { type: Boolean, default: true },
        badge: localized,
        title: localized,
        text: localized,
        button: linkShape,
        image: localizedMedia,
      },
      sidebarCount: { type: Number, default: 4, min: 1, max: 10 },
      seoSuffix: localized,
    },

    labels: {
      readTime: {
        en: { type: String, trim: true, default: "{minutes} min read" },
        ar: { type: String, trim: true, default: "{minutes} دقائق قراءة" },
      },
      tagsLabel: localized,
      writtenByLabel: localized,
      backToAllLabel: localized,
      otherBlogsTitle: localized,
      viewAllLabel: localized,
      readMoreLabel: localized,
    },
  },
  { timestamps: true },
);

export const InsightsContent = model<IInsightsContent>(
  "InsightsContent",
  contentSchema,
);
