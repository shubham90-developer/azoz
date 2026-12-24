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
  title: localized,
  paragraphs: z.array(localized).max(100).default([]),
  features: z.array(localized).max(100).default([]),
  imageUrl: imageUrl.optional(),
}).strict();
export const updateWhyChooseUsSchema = z.object({
  title: localized.optional(),
  paragraphs: z.array(localized).max(100).optional(),
  features: z.array(localized).max(100).optional(),
  imageUrl: imageUrl.optional(),
}).strict();
