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
  country: localized,
  city: localized,
  officeType: localized,
  officeName: localized,
  address: localized,
  description: localized,
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  order: z.number().int().min(0).max(100000).default(0),
  isActive: z.boolean().default(false),
  imageUrl: imageUrl.optional(),
}).strict();
export const createGlobalFootprintSchema = contentSchema;
export const updateGlobalFootprintSchema = z.object({
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120).refine(v => v !== "admin" && v !== "seed-defaults", "Reserved slug").optional(),
  country: localized.optional(),
  city: localized.optional(),
  officeType: localized.optional(),
  officeName: localized.optional(),
  address: localized.optional(),
  description: localized.optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  order: z.number().int().min(0).max(100000).optional(),
  isActive: z.boolean().optional(),
  imageUrl: imageUrl.optional(),
}).strict();
