import { z } from "zod";

const localized = z.object({
  en: z.string().trim().min(1, "English value is required").max(20000),
  ar: z.string().trim().max(20000).default(""),
}).strict();
const optionalLocalized = z.object({
  en: z.string().trim().max(20000).default(""),
  ar: z.string().trim().max(20000).default(""),
}).strict();
const section = z.object({
  id: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120),
  title: localized,
  text: localized,
}).strict();

const contentSchema = z.object({
  description: optionalLocalized.default({ en: "", ar: "" }),
  lastUpdated: z.union([z.literal(""), z.iso.date()]).default(""),
  sections: z.array(section).max(100).refine(items => new Set(items.map(x => x.id)).size === items.length, "Section ids must be unique").default([]),
}).strict();
export const updateTermsAndConditionsSchema = z.object({
  description: optionalLocalized.optional(),
  lastUpdated: z.union([z.literal(""), z.iso.date()]).optional(),
  sections: z.array(section).max(100).refine(items => new Set(items.map(x => x.id)).size === items.length, "Section ids must be unique").optional(),
}).strict();
