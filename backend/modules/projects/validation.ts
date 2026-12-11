import { z } from "zod";

/* ---------- reusable pieces ---------- */

// Required in both languages
const localizedString = z.object({
  en: z.string().trim().min(1, "English value is required"),
  ar: z.string().trim().min(1, "Arabic value is required"),
});

// May be left empty (SEO)
const optionalLocalizedString = z.object({
  en: z.string().trim(),
  ar: z.string().trim(),
});

// Multipart bodies send booleans as the strings "true" / "false"
const booleanField = z.preprocess(
  (v) => (v === "true" ? true : v === "false" ? false : v),
  z.boolean(),
);

const href = z.string().trim().min(1, "Link is required").max(300);

/* ---------- project parts ---------- */

const specSchema = z.object({
  label: localizedString,
  value: localizedString,
});

// Text of one tab. Gallery images arrive as files (tabImagesEn_0, tabImagesAr_0, ...).
// Send `_id` for tabs that already exist so their images are kept.
const tabSchema = z.object({
  _id: z.string().optional(),
  label: localizedString,
  overview: z
    .array(localizedString)
    .max(8, "At most 8 overview paragraphs per tab"),
  features: z.array(localizedString).max(20, "At most 20 features per tab"),
  specs: z.array(specSchema).max(25, "At most 25 specifications per tab"),
  applications: z
    .array(localizedString)
    .max(25, "At most 25 applications per tab"),
});

const labelsSchema = z.object({
  eyebrow: localizedString,
  overview: localizedString,
  features: localizedString,
  specs: localizedString,
  applications: localizedString,
  otherProjects: localizedString,
});

const ctaSchema = z.object({
  badge: localizedString,
  heading: localizedString,
  text: localizedString,
  buttonLabel: localizedString,
  buttonHref: href,
});

const seoSchema = z.object({
  metaTitle: optionalLocalizedString,
  metaDescription: optionalLocalizedString,
});

/* ---------- project ---------- */

// Text fields only. Images arrive as files, not in the body.
export const createProjectSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Slug is required")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug may only contain lowercase letters, numbers and hyphens",
    ),

  // Form-data sends numbers/booleans as strings, so coerce first
  order: z.coerce.number().int().min(0).optional(),
  isActive: booleanField.optional(),
  isFeatured: booleanField.optional(),
  showOnHome: booleanField.optional(),

  title: localizedString,
  tabs: z
    .array(tabSchema)
    .min(1, "At least one tab is required")
    .max(6, "At most 6 tabs are allowed"),

  // Leave these out to keep the default headings / banner text
  labels: labelsSchema.optional(),
  cta: ctaSchema.optional(),
  seo: seoSchema.optional(),
});

// Every part is optional. A part that is sent replaces the saved one.
export const updateProjectSchema = createProjectSchema.partial().extend({
  // publicIds of existing images to remove (form-data sends one string or many)
  removePublicIds: z
    .union([z.string(), z.array(z.string())])
    .optional()
    .transform((v) => (v === undefined ? [] : Array.isArray(v) ? v : [v])),
});

/* ---------- section text ---------- */

export const updateProjectsSectionSchema = z
  .object({
    label: localizedString,
    heading: localizedString,
    description: localizedString,
    sideText: localizedString,
    cardLabel: localizedString,
    viewMoreLabel: localizedString,
    viewMoreHref: href,
  })
  .partial();

/* ---------- query strings ---------- */

export const langQuerySchema = z.object({
  lang: z.enum(["en", "ar"]).optional(),
});

// GET /projects?lang=en&home=true&limit=6
export const listQuerySchema = langQuerySchema.extend({
  home: z.enum(["true", "false"]).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
});
