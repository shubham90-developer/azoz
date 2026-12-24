import { z } from "zod";

const localized = z.object({
  en: z.string().trim().min(1, "English value is required").max(20000),
  ar: z.string().trim().max(20000).default(""),
}).strict();
const optionalLocalized = z.object({
  en: z.string().trim().max(20000).default(""),
  ar: z.string().trim().max(20000).default(""),
}).strict();
// Local public assets or HTTP(S) URLs. An empty string clears the image.
const imageUrl = z.string().trim().max(2048).refine(
  v => !v || (/^\/(?![\/\\])/.test(v) && !/[\\<>\s]/.test(v)) ||
    (/^https?:\/\//i.test(v) && z.url().safeParse(v).success),
  "Use a local asset path or HTTP(S) image URL",
);

const contentSchema = z.object({
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120).refine(v => v !== "admin" && v !== "seed-defaults", "Reserved slug"),
  title: localized,
  summary: localized,
  description: optionalLocalized.default({ en: "", ar: "" }),
  needs: z.array(localized).max(100).default([]),
  serviceIds: z.array(z.string().regex(/^[a-f0-9]{24}$/i, "Invalid service ID")).max(50).default([]),
  order: z.number().int().min(0).max(100000).default(0),
  isActive: z.boolean().default(false),
  imageUrl: imageUrl.optional(),
}).strict();
export const createIndustrySchema = contentSchema;
export const updateIndustrySchema = z.object({
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120).refine(v => v !== "admin" && v !== "seed-defaults", "Reserved slug").optional(),
  title: localized.optional(),
  summary: localized.optional(),
  description: optionalLocalized.optional(),
  needs: z.array(localized).max(100).optional(),
  serviceIds: z.array(z.string().regex(/^[a-f0-9]{24}$/i, "Invalid service ID")).max(50).optional(),
  order: z.number().int().min(0).max(100000).optional(),
  isActive: z.boolean().optional(),
  imageUrl: imageUrl.optional(),
}).strict();
