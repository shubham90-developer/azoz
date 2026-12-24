import { z } from "zod";

const localized = z.object({
  en: z.string().trim().min(1, "English value is required").max(20000),
  ar: z.string().trim().max(20000).default(""),
}).strict();
const optionalLocalized = z.object({
  en: z.string().trim().max(20000).default(""),
  ar: z.string().trim().max(20000).default(""),
}).strict();

const contentSchema = z.object({
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120).refine(v => v !== "admin" && v !== "seed-defaults", "Reserved slug"),
  clientName: localized,
  company: optionalLocalized.default({ en: "", ar: "" }),
  role: optionalLocalized.default({ en: "", ar: "" }),
  city: optionalLocalized.default({ en: "", ar: "" }),
  quote: localized,
  rating: z.number().int().min(1).max(5),
  order: z.number().int().min(0).max(100000).default(0),
  isActive: z.boolean().default(false),
}).strict();
export const createTestimonialSchema = contentSchema;
export const updateTestimonialSchema = z.object({
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120).refine(v => v !== "admin" && v !== "seed-defaults", "Reserved slug").optional(),
  clientName: localized.optional(),
  company: optionalLocalized.optional(),
  role: optionalLocalized.optional(),
  city: optionalLocalized.optional(),
  quote: localized.optional(),
  rating: z.number().int().min(1).max(5).optional(),
  order: z.number().int().min(0).max(100000).optional(),
  isActive: z.boolean().optional(),
}).strict();
