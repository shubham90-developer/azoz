import { z } from "zod";
import {
  INSIGHT_SLOTS,
  INSIGHT_STATUSES,
  INSIGHT_TONES,
  MAX_PARAGRAPHS,
  MAX_RELATED,
  MAX_TAGS,
  SOCIAL_PLATFORMS,
} from "./interface";

/* ---------- reusable pieces ---------- */

// Required in both languages
const requiredLoc = z.object({
  en: z.string().trim().min(1, "English value is required"),
  ar: z.string().trim().min(1, "Arabic value is required"),
});

// May be left empty in either language
const loc = z.object({
  en: z.string().trim().default(""),
  ar: z.string().trim().default(""),
});

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");

// Multipart bodies send booleans / numbers as strings
const booleanField = z.preprocess(
  (v) => (v === "true" ? true : v === "false" ? false : v),
  z.boolean(),
);

// Only the id travels for a populated category ({ _id, name, slug })
const categoryId = z.preprocess(
  (v) =>
    v && typeof v === "object" && "_id" in v ? (v as { _id: unknown })._id : v,
  objectId,
);

// Removes the empty rows the admin form adds with its "Add" button
const nonEmpty = (v: { en: string; ar: string }) => !!(v.en || v.ar);

/* ---------- categories ---------- */

export const createCategorySchema = z.object({
  name: requiredLoc,
  slug: loc.optional(), // generated from the name when empty
  order: z.coerce.number().int().min(0).optional(),
  active: booleanField.optional(),
});

export const updateCategorySchema = createCategorySchema.partial();

/* ---------- articles ---------- */

const authorSchema = z.object({ name: loc, role: loc, bio: loc });

const bodySchema = z.object({
  lead: requiredLoc,
  quote: z.object({ text: loc, by: loc }),
  paragraphs: z
    .array(loc)
    .max(MAX_PARAGRAPHS, `At most ${MAX_PARAGRAPHS} paragraphs`)
    .transform((rows) => rows.filter(nonEmpty)),
});

const placementSchema = z.object({
  slot: z.enum(INSIGHT_SLOTS),
  tone: z.enum(INSIGHT_TONES),
  slotOrder: z.coerce.number().int().min(0),
  showOnHome: booleanField,
  homeFeatured: booleanField,
  homeOrder: z.coerce.number().int().min(0),
});

const seoTextSchema = z.object({
  metaTitle: loc,
  metaDescription: loc,
  ogTitle: loc,
  ogDescription: loc,
});

// Text fields only. Images arrive as files, not in the body.
// No .default() here on purpose: in Zod 4 a default also fills fields on a
// PATCH, which would overwrite saved data. The Mongoose model supplies defaults.
export const createInsightSchema = z.object({
  category: categoryId,
  title: requiredLoc,
  slug: loc.optional(), // generated from the title when empty
  summary: requiredLoc,
  body: bodySchema,
  tags: z
    .array(loc)
    .max(MAX_TAGS, `At most ${MAX_TAGS} tags`)
    .transform((rows) => rows.filter(nonEmpty))
    .optional(),
  author: authorSchema.optional(),
  coverAlt: loc.optional(),
  publishedAt: z.coerce.date().optional(),
  readTimeMinutes: z.coerce.number().int().min(1).max(120).optional(),
  status: z.enum(INSIGHT_STATUSES).optional(),
  order: z.coerce.number().int().min(0).optional(),
  placement: placementSchema.optional(),
  relatedInsights: z
    .array(objectId)
    .max(MAX_RELATED, `At most ${MAX_RELATED} related articles`)
    .optional(),
  seo: seoTextSchema.optional(),
});

// Every part is optional. A part that is sent replaces the saved one.
export const updateInsightSchema = createInsightSchema.partial().extend({
  // publicIds of existing images to remove (form-data sends one string or many)
  removePublicIds: z
    .union([z.string(), z.array(z.string())])
    .optional()
    .transform((v) => (v === undefined ? [] : Array.isArray(v) ? v : [v])),
});

/* ---------- site content ---------- */

const link = z.object({ label: loc, href: loc });
const heading = z.object({ label: loc, title: loc, description: loc });
const banner = z.object({
  eyebrow: loc,
  title: loc,
  accent: loc,
  description: loc,
  homeLabel: loc,
});

// "{minutes}" is replaced by the number of minutes on the website
const readTimeText = z.object({
  en: z
    .string()
    .trim()
    .includes("{minutes}", "English text must contain {minutes}"),
  ar: z
    .string()
    .trim()
    .includes("{minutes}", "Arabic text must contain {minutes}"),
});

const homeSchema = heading.extend({
  viewAllButton: link,
  listCount: z.coerce.number().int().min(1).max(6),
});

const listingSchema = z.object({
  banner: banner.extend({ currentLabel: loc }),
  highlights: heading,
  social: z.object({
    enabled: booleanField,
    platform: z.enum(SOCIAL_PLATFORMS),
    text: loc,
    postedAt: z.coerce.date(),
    href: z.string().trim().max(500),
  }),
  promo: z.object({
    enabled: booleanField,
    title: loc,
    imageAlt: loc,
    href: loc,
  }),
  allPosts: z.object({
    label: loc,
    title: loc,
    pageSize: z.coerce.number().int().min(3).max(48),
    emptyMessage: loc,
  }),
  seo: seoTextSchema,
});

const detailSchema = z.object({
  banner: banner.extend({ insightsLabel: loc, currentLabel: loc }),
  heading,
  sidebarCta: z.object({
    enabled: booleanField,
    badge: loc,
    title: loc,
    text: loc,
    button: link,
  }),
  sidebarCount: z.coerce.number().int().min(1).max(10),
  seoSuffix: loc,
});

const labelsSchema = z.object({
  readTime: readTimeText,
  tagsLabel: loc,
  writtenByLabel: loc,
  backToAllLabel: loc,
  otherBlogsTitle: loc,
  viewAllLabel: loc,
  readMoreLabel: loc,
});

// Each section that is sent replaces the saved section's text (images are kept).
// The controller makes sure the very first save contains all four sections.
export const updateContentSchema = z.object({
  home: homeSchema.optional(),
  listing: listingSchema.optional(),
  detail: detailSchema.optional(),
  labels: labelsSchema.optional(),
  removePublicIds: z
    .union([z.string(), z.array(z.string())])
    .optional()
    .transform((v) => (v === undefined ? [] : Array.isArray(v) ? v : [v])),
});

/* ---------- query strings ---------- */

// GET /insights?page=1&limit=6&category=<id | slug>
export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).optional(),
  category: z.string().trim().min(1).optional(),
});

// GET /insights/admin/list?status=draft|published
export const adminListQuerySchema = z.object({
  status: z.enum(INSIGHT_STATUSES).optional(),
});
