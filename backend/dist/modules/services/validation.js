"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.langQuerySchema = exports.updateServiceSchema = exports.createServiceSchema = void 0;
const zod_1 = require("zod");
const interface_1 = require("./interface");
/* ---------- reusable pieces ---------- */
// Required in both languages
const localizedString = zod_1.z.object({
    en: zod_1.z.string().trim().min(1, "English value is required"),
    ar: zod_1.z.string().trim().min(1, "Arabic value is required"),
});
// May be left empty (alt text, FAQ description)
const optionalLocalizedString = zod_1.z.object({
    en: zod_1.z.string().trim(),
    ar: zod_1.z.string().trim(),
});
const icon = zod_1.z.enum(interface_1.SERVICE_ICONS);
// Multipart bodies send booleans as the strings "true" / "false"
const booleanField = zod_1.z.preprocess((v) => (v === "true" ? true : v === "false" ? false : v), zod_1.z.boolean());
/* ---------- sections ---------- */
const cardSchema = zod_1.z.object({
    title: localizedString,
    tagline: localizedString,
    description: localizedString,
    icon,
});
const heroSchema = zod_1.z.object({
    eyebrow: localizedString,
    heading: localizedString,
    paragraph: localizedString,
    contactButtonLabel: localizedString,
    contactButtonHref: zod_1.z.string().trim().min(1, "Button link is required"),
    phone: zod_1.z.string().trim().max(30).optional(),
});
const overviewSchema = zod_1.z.object({
    heading: localizedString,
    paragraphs: zod_1.z
        .array(localizedString)
        .min(1, "At least one paragraph is required")
        .max(6, "At most 6 paragraphs are allowed"),
});
const whatIsSchema = zod_1.z.object({
    heading: localizedString,
    text: localizedString,
    applications: zod_1.z.array(localizedString).max(30, "At most 30 applications"),
});
const systemTypeSchema = zod_1.z.object({
    heading: localizedString,
    name: localizedString,
    text: localizedString,
    featuresLabel: localizedString,
    features: zod_1.z.array(localizedString).max(15, "At most 15 features per type"),
});
const benefitItemSchema = zod_1.z.object({
    icon,
    title: localizedString,
    text: localizedString,
});
const benefitsSchema = zod_1.z.object({
    heading: localizedString,
    items: zod_1.z.array(benefitItemSchema).max(8, "At most 8 benefits are allowed"),
});
const placesSchema = zod_1.z.object({
    label: localizedString,
    heading: localizedString,
    places: zod_1.z.array(localizedString).max(40, "At most 40 places are allowed"),
});
const whyItemSchema = zod_1.z.object({
    icon,
    title: localizedString,
    text: localizedString,
});
const whyChooseUsSchema = zod_1.z.object({
    label: localizedString,
    heading: localizedString,
    items: zod_1.z.array(whyItemSchema).max(9, "At most 9 items are allowed"),
});
const faqItemSchema = zod_1.z.object({
    question: localizedString,
    answer: localizedString,
});
const faqSchema = zod_1.z.object({
    label: localizedString,
    heading: localizedString,
    description: optionalLocalizedString,
    items: zod_1.z.array(faqItemSchema).max(15, "At most 15 questions are allowed"),
});
const seoSchema = zod_1.z.object({
    metaTitle: localizedString,
    metaDescription: localizedString,
});
// Text of the two photos under "Overview". The images themselves arrive as files
// (overviewPhotoEn_0, overviewPhotoAr_0, ...). Send `_id` for photos that already exist.
const overviewPhotoSchema = zod_1.z.object({
    _id: zod_1.z.string().optional(),
    alt: optionalLocalizedString,
});
/* ---------- service ---------- */
// Text fields only. Images arrive as files, not in the body.
exports.createServiceSchema = zod_1.z.object({
    slug: zod_1.z
        .string()
        .trim()
        .toLowerCase()
        .min(1, "Slug is required")
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug may only contain lowercase letters, numbers and hyphens"),
    // Form-data sends numbers/booleans as strings, so coerce first
    order: zod_1.z.coerce.number().int().min(0).optional(),
    isActive: booleanField.optional(),
    card: cardSchema,
    hero: heroSchema,
    overview: overviewSchema,
    whatIs: whatIsSchema,
    systemTypes: zod_1.z.array(systemTypeSchema).max(4, "At most 4 system types"),
    benefits: benefitsSchema,
    places: placesSchema,
    whyChooseUs: whyChooseUsSchema,
    faq: faqSchema,
    seo: seoSchema,
    overviewPhotos: zod_1.z
        .array(overviewPhotoSchema)
        .max(4, "At most 4 overview photos")
        .optional(),
});
// Every part is optional. A part that is sent replaces the saved one.
exports.updateServiceSchema = exports.createServiceSchema.partial().extend({
    // publicIds of existing images to remove (form-data sends one string or many)
    removePublicIds: zod_1.z
        .union([zod_1.z.string(), zod_1.z.array(zod_1.z.string())])
        .optional()
        .transform((v) => (v === undefined ? [] : Array.isArray(v) ? v : [v])),
});
exports.langQuerySchema = zod_1.z.object({
    lang: zod_1.z.enum(["en", "ar"]).optional(),
});
