"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listQuerySchema = exports.langQuerySchema = exports.updateProjectsSectionSchema = exports.updateProjectSchema = exports.createProjectSchema = void 0;
const zod_1 = require("zod");
/* ---------- reusable pieces ---------- */
// Required in both languages
const localizedString = zod_1.z.object({
    en: zod_1.z.string().trim().min(1, "English value is required"),
    ar: zod_1.z.string().trim().min(1, "Arabic value is required"),
});
// May be left empty (SEO)
const optionalLocalizedString = zod_1.z.object({
    en: zod_1.z.string().trim(),
    ar: zod_1.z.string().trim(),
});
// Multipart bodies send booleans as the strings "true" / "false"
const booleanField = zod_1.z.preprocess((v) => (v === "true" ? true : v === "false" ? false : v), zod_1.z.boolean());
const href = zod_1.z.string().trim().min(1, "Link is required").max(300);
/* ---------- project parts ---------- */
const specSchema = zod_1.z.object({
    label: localizedString,
    value: localizedString,
});
// Text of one tab. Gallery images arrive as files (tabImagesEn_0, tabImagesAr_0, ...).
// Send `_id` for tabs that already exist so their images are kept.
const tabSchema = zod_1.z.object({
    _id: zod_1.z.string().optional(),
    label: localizedString,
    overview: zod_1.z
        .array(localizedString)
        .max(8, "At most 8 overview paragraphs per tab"),
    features: zod_1.z.array(localizedString).max(20, "At most 20 features per tab"),
    specs: zod_1.z.array(specSchema).max(25, "At most 25 specifications per tab"),
    applications: zod_1.z
        .array(localizedString)
        .max(25, "At most 25 applications per tab"),
});
const labelsSchema = zod_1.z.object({
    eyebrow: localizedString,
    overview: localizedString,
    features: localizedString,
    specs: localizedString,
    applications: localizedString,
    otherProjects: localizedString,
});
const ctaSchema = zod_1.z.object({
    badge: localizedString,
    heading: localizedString,
    text: localizedString,
    buttonLabel: localizedString,
    buttonHref: href,
});
const seoSchema = zod_1.z.object({
    metaTitle: optionalLocalizedString,
    metaDescription: optionalLocalizedString,
});
/* ---------- project ---------- */
// Text fields only. Images arrive as files, not in the body.
exports.createProjectSchema = zod_1.z.object({
    slug: zod_1.z
        .string()
        .trim()
        .toLowerCase()
        .min(1, "Slug is required")
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug may only contain lowercase letters, numbers and hyphens"),
    // Form-data sends numbers/booleans as strings, so coerce first
    order: zod_1.z.coerce.number().int().min(0).optional(),
    isActive: booleanField.optional(),
    isFeatured: booleanField.optional(),
    showOnHome: booleanField.optional(),
    title: localizedString,
    tabs: zod_1.z
        .array(tabSchema)
        .min(1, "At least one tab is required")
        .max(6, "At most 6 tabs are allowed"),
    // Leave these out to keep the default headings / banner text
    labels: labelsSchema.optional(),
    cta: ctaSchema.optional(),
    seo: seoSchema.optional(),
});
// Every part is optional. A part that is sent replaces the saved one.
exports.updateProjectSchema = exports.createProjectSchema.partial().extend({
    // publicIds of existing images to remove (form-data sends one string or many)
    removePublicIds: zod_1.z
        .union([zod_1.z.string(), zod_1.z.array(zod_1.z.string())])
        .optional()
        .transform((v) => (v === undefined ? [] : Array.isArray(v) ? v : [v])),
});
/* ---------- section text ---------- */
exports.updateProjectsSectionSchema = zod_1.z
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
exports.langQuerySchema = zod_1.z.object({
    lang: zod_1.z.enum(["en", "ar"]).optional(),
});
// GET /projects?lang=en&home=true&limit=6
exports.listQuerySchema = exports.langQuerySchema.extend({
    home: zod_1.z.enum(["true", "false"]).optional(),
    limit: zod_1.z.coerce.number().int().min(1).max(50).optional(),
});
