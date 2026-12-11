import { z } from "zod";
import { SERVICE_ICONS } from "./interface";

/* ---------- reusable pieces ---------- */

// Required in both languages
const localizedString = z.object({
  en: z.string().trim().min(1, "English value is required"),
  ar: z.string().trim().min(1, "Arabic value is required"),
});

// May be left empty (alt text, FAQ description)
const optionalLocalizedString = z.object({
  en: z.string().trim(),
  ar: z.string().trim(),
});

const icon = z.enum(SERVICE_ICONS);

// Multipart bodies send booleans as the strings "true" / "false"
const booleanField = z.preprocess(
  (v) => (v === "true" ? true : v === "false" ? false : v),
  z.boolean(),
);

/* ---------- sections ---------- */

const cardSchema = z.object({
  title: localizedString,
  tagline: localizedString,
  description: localizedString,
  icon,
});

const heroSchema = z.object({
  eyebrow: localizedString,
  heading: localizedString,
  paragraph: localizedString,
  contactButtonLabel: localizedString,
  contactButtonHref: z.string().trim().min(1, "Button link is required"),
  phone: z.string().trim().max(30).optional(),
});

const overviewSchema = z.object({
  heading: localizedString,
  paragraphs: z
    .array(localizedString)
    .min(1, "At least one paragraph is required")
    .max(6, "At most 6 paragraphs are allowed"),
});

const whatIsSchema = z.object({
  heading: localizedString,
  text: localizedString,
  applications: z.array(localizedString).max(30, "At most 30 applications"),
});

const systemTypeSchema = z.object({
  heading: localizedString,
  name: localizedString,
  text: localizedString,
  featuresLabel: localizedString,
  features: z.array(localizedString).max(15, "At most 15 features per type"),
});

const benefitItemSchema = z.object({
  icon,
  title: localizedString,
  text: localizedString,
});

const benefitsSchema = z.object({
  heading: localizedString,
  items: z.array(benefitItemSchema).max(8, "At most 8 benefits are allowed"),
});

const placesSchema = z.object({
  label: localizedString,
  heading: localizedString,
  places: z.array(localizedString).max(40, "At most 40 places are allowed"),
});

const whyItemSchema = z.object({
  icon,
  title: localizedString,
  text: localizedString,
});

const whyChooseUsSchema = z.object({
  label: localizedString,
  heading: localizedString,
  items: z.array(whyItemSchema).max(9, "At most 9 items are allowed"),
});

const faqItemSchema = z.object({
  question: localizedString,
  answer: localizedString,
});

const faqSchema = z.object({
  label: localizedString,
  heading: localizedString,
  description: optionalLocalizedString,
  items: z.array(faqItemSchema).max(15, "At most 15 questions are allowed"),
});

const seoSchema = z.object({
  metaTitle: localizedString,
  metaDescription: localizedString,
});

// Text of the two photos under "Overview". The images themselves arrive as files
// (overviewPhotoEn_0, overviewPhotoAr_0, ...). Send `_id` for photos that already exist.
const overviewPhotoSchema = z.object({
  _id: z.string().optional(),
  alt: optionalLocalizedString,
});

/* ---------- service ---------- */

// Text fields only. Images arrive as files, not in the body.
export const createServiceSchema = z.object({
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

  card: cardSchema,
  hero: heroSchema,
  overview: overviewSchema,
  whatIs: whatIsSchema,
  systemTypes: z.array(systemTypeSchema).max(4, "At most 4 system types"),
  benefits: benefitsSchema,
  places: placesSchema,
  whyChooseUs: whyChooseUsSchema,
  faq: faqSchema,
  seo: seoSchema,

  overviewPhotos: z
    .array(overviewPhotoSchema)
    .max(4, "At most 4 overview photos")
    .optional(),
});

// Every part is optional. A part that is sent replaces the saved one.
export const updateServiceSchema = createServiceSchema.partial().extend({
  // publicIds of existing images to remove (form-data sends one string or many)
  removePublicIds: z
    .union([z.string(), z.array(z.string())])
    .optional()
    .transform((v) => (v === undefined ? [] : Array.isArray(v) ? v : [v])),
});

export const langQuerySchema = z.object({
  lang: z.enum(["en", "ar"]).optional(),
});
