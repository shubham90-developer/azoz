import { z } from "zod";

const localizedString = z.object({
  en: z.string().trim().min(1, "English value is required"),
  ar: z.string().trim().min(1, "Arabic value is required"),
});

const ctaSchema = z.object({
  label: localizedString,
  href: localizedString,
});

const statSchema = z.object({
  value: localizedString,
  label: localizedString,
});

// Text fields only. Images/videos arrive as files, not in the body.
export const createBannerSchema = z.object({
  eyebrow: localizedString,

  titleStart: localizedString,
  titleHighlight: localizedString,
  titleEnd: localizedString,

  description: localizedString,
  cta: ctaSchema,
  sideNote: localizedString,

  stats: z
    .array(statSchema)
    .min(1, "At least one stat is required")
    .max(6, "At most 6 stats are allowed"),

  verticalText: localizedString,

  // Form-data sends numbers as strings, so coerce first
  order: z.coerce.number().int().min(0).optional(),
});

export const updateBannerSchema = createBannerSchema.partial().extend({
  // publicIds of existing images/videos to remove (form-data sends one string or many)
  removePublicIds: z
    .union([z.string(), z.array(z.string())])
    .optional()
    .transform((v) => (v === undefined ? [] : Array.isArray(v) ? v : [v])),
});

export const langQuerySchema = z.object({
  lang: z.enum(["en", "ar"]).optional(),
});
