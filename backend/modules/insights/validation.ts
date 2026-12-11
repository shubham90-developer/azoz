import mongoose from "mongoose";
import { z } from "zod";
import {
  INSIGHT_SLOTS,
  INSIGHT_TONES,
  MAX_PARAGRAPHS,
  MAX_RELATED,
  MAX_TAGS,
} from "./interface";

/* ───────────── building blocks ───────────── */

// Both languages are required
const localized = z.object({
  en: z.string().trim().min(1, "English value is required"),
  ar: z.string().trim().min(1, "Arabic value is required"),
});

// May be empty or left out entirely
const localizedOptional = z
  .object({
    en: z.string().trim().default(""),
    ar: z.string().trim().default(""),
  })
  .default({ en: "", ar: "" });

const objectId = z
  .string()
  .refine((v) => mongoose.isValidObjectId(v), "Invalid id");

// Multipart form fields arrive as strings ("12", "true"), so convert them
const int = (min: number, max: number) =>
  z.coerce.number().int().min(min).max(max);
const booleanField = z.preprocess(
  (v) => (v === "true" ? true : v === "false" ? false : v),
  z.boolean(),
);

const link = z
  .object({ label: localizedOptional, href: localizedOptional })
  .prefault({});

/* ───────────── site content ───────────── */

const sectionHeading = z.object({
  label: localizedOptional,
  title: localizedOptional,
  description: localizedOptional,
});

const banner = z.object({
  eyebrow: localizedOptional,
  title: localizedOptional,
  accent: localizedOptional,
  description: localizedOptional,
  homeLabel: localizedOptional,
});

const homeSection = sectionHeading.extend({
  title: localized, // the home heading must exist in both languages
  viewAllButton: link,
  listCount: int(1, 6).default(3),
});

const listingPage = z.object({
  banner: banner.extend({
    title: localized,
    accent: localized,
    currentLabel: localizedOptional,
  }),
  highlights: sectionHeading.prefault({}),
  social: z
    .object({
      enabled: booleanField.default(true),
      platform: z
        .enum(["instagram", "facebook", "linkedin", "youtube", "x", "tiktok"])
        .default("instagram"),
      text: localizedOptional,
      postedAt: z.coerce.date().default(() => new Date()),
      href: z.string().trim().max(500).default(""),
    })
    .prefault({}),
  promo: z
    .object({
      enabled: booleanField.default(true),
      title: localizedOptional,
      imageAlt: localizedOptional,
      href: localizedOptional,
    })
    .prefault({}),
  allPosts: z
    .object({
      label: localizedOptional,
      title: localized,
      pageSize: int(3, 48).default(6),
      emptyMessage: localizedOptional,
    })
    .prefault({ title: { en: "All insights", ar: "كل المقالات" } }),
  seo: z
    .object({
      metaTitle: localizedOptional,
      metaDescription: localizedOptional,
      ogTitle: localizedOptional,
      ogDescription: localizedOptional,
    })
    .prefault({}),
});

const detailPage = z.object({
  banner: banner.extend({
    title: localized,
    accent: localized,
    insightsLabel: localizedOptional,
    currentLabel: localizedOptional,
  }),
  heading: sectionHeading.prefault({}),
  sidebarCta: z
    .object({
      enabled: booleanField.default(true),
      badge: localizedOptional,
      title: localizedOptional,
      text: localizedOptional,
      button: link,
    })
    .prefault({}),
  sidebarCount: int(1, 10).default(4),
  seoSuffix: localizedOptional,
});

const labels = z.object({
  readTime: localized.refine(
    (v) => v.en.includes("{minutes}") && v.ar.includes("{minutes}"),
    'Use "{minutes}" in both languages, e.g. "{minutes} min read"',
  ),
  tagsLabel: localizedOptional,
  writtenByLabel: localizedOptional,
  backToAllLabel: localizedOptional,
  otherBlogsTitle: localizedOptional,
  viewAllLabel: localizedOptional,
  readMoreLabel: localizedOptional,
});

// First save: every section is required
export const createInsightsContentSchema = z.object({
  home: homeSection,
  listing: listingPage,
  detail: detailPage,
  labels,
});

// Later saves: send only the sections you changed
export const updateInsightsContentSchema = z.object({
  home: homeSection.optional(),
  listing: listingPage.optional(),
  detail: detailPage.optional(),
  labels: labels.optional(),
});

/* ───────────── categories ───────────── */

export const createCategorySchema = z.object({
  name: localized,
  slug: localizedOptional.optional(), // generated from the name when empty
  order: int(0, 9999).optional(),
  active: booleanField.optional(),
});

export const updateCategorySchema = z.object({
  name: localized.optional(),
  slug: localizedOptional.optional(),
  order: int(0, 9999).optional(),
  active: booleanField.optional(),
});

/* ───────────── insights (articles) ───────────── */

const body = z.object({
  lead: localized,
  quote: z
    .object({ text: localizedOptional, by: localizedOptional })
    .prefault({}),
  paragraphs: z
    .array(localized)
    .max(MAX_PARAGRAPHS, `At most ${MAX_PARAGRAPHS} paragraphs`)
    .default([]),
});

const author = z
  .object({
    name: localizedOptional,
    role: localizedOptional,
    bio: localizedOptional,
  })
  .prefault({});

const placement = z
  .object({
    slot: z.enum(INSIGHT_SLOTS).default("none"),
    tone: z.enum(INSIGHT_TONES).default("navy"),
    slotOrder: int(0, 99).default(0),
    showOnHome: booleanField.default(false),
    homeFeatured: booleanField.default(false),
    homeOrder: int(0, 99).default(0),
  })
  .prefault({});

const seo = z
  .object({
    metaTitle: localizedOptional,
    metaDescription: localizedOptional,
    ogTitle: localizedOptional,
    ogDescription: localizedOptional,
  })
  .prefault({});

const tags = z.array(localized).max(MAX_TAGS, `At most ${MAX_TAGS} tags`);

const related = z
  .array(objectId)
  .max(MAX_RELATED, `At most ${MAX_RELATED} related articles`);

export const createInsightSchema = z.object({
  category: objectId,
  title: localized,
  slug: localizedOptional.optional(), // generated from the title when empty
  summary: localized,
  body,
  tags: tags.default([]),
  author,
  coverAlt: localizedOptional,
  publishedAt: z.coerce.date().optional(),
  readTimeMinutes: int(1, 120).default(3),
  status: z.enum(["draft", "published"]).default("draft"),
  order: int(0, 9999).default(0),
  placement,
  relatedInsights: related.default([]),
  seo,
});

// Every part is optional. A part that is sent replaces the saved one
// (images that are not re-uploaded are kept).
export const updateInsightSchema = z.object({
  category: objectId.optional(),
  title: localized.optional(),
  slug: localizedOptional.optional(),
  summary: localized.optional(),
  body: body.optional(),
  tags: tags.optional(),
  author: author.optional(),
  coverAlt: localizedOptional.optional(),
  publishedAt: z.coerce.date().optional(),
  readTimeMinutes: int(1, 120).optional(),
  status: z.enum(["draft", "published"]).optional(),
  order: int(0, 9999).optional(),
  placement: placement.optional(),
  relatedInsights: related.optional(),
  seo: seo.optional(),
});

/* ───────────── public list query ───────────── */

export const listQuerySchema = z.object({
  page: int(1, 10000).default(1),
  limit: int(1, 48).optional(), // default comes from the saved content (allPosts.pageSize)
  category: z.string().trim().max(120).optional(), // id or slug
});

export type CreateInsightInput = z.infer<typeof createInsightSchema>;
export type UpdateInsightInput = z.infer<typeof updateInsightSchema>;
export type UpdateInsightsContentInput = z.infer<
  typeof updateInsightsContentSchema
>;
