"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.langQuerySchema = exports.updateBannerSchema = exports.createBannerSchema = void 0;
const zod_1 = require("zod");
const localizedString = zod_1.z.object({
    en: zod_1.z.string().trim().min(1, "English value is required"),
    ar: zod_1.z.string().trim().min(1, "Arabic value is required"),
});
const ctaSchema = zod_1.z.object({
    label: localizedString,
    href: localizedString,
});
const statSchema = zod_1.z.object({
    value: localizedString,
    label: localizedString,
});
// Text fields only. Images/videos arrive as files, not in the body.
exports.createBannerSchema = zod_1.z.object({
    eyebrow: localizedString,
    titleStart: localizedString,
    titleHighlight: localizedString,
    titleEnd: localizedString,
    description: localizedString,
    cta: ctaSchema,
    sideNote: localizedString,
    stats: zod_1.z
        .array(statSchema)
        .min(1, "At least one stat is required")
        .max(6, "At most 6 stats are allowed"),
    verticalText: localizedString,
    // Form-data sends numbers as strings, so coerce first
    order: zod_1.z.coerce.number().int().min(0).optional(),
});
exports.updateBannerSchema = exports.createBannerSchema.partial().extend({
    // publicIds of existing images/videos to remove (form-data sends one string or many)
    removePublicIds: zod_1.z
        .union([zod_1.z.string(), zod_1.z.array(zod_1.z.string())])
        .optional()
        .transform((v) => (v === undefined ? [] : Array.isArray(v) ? v : [v])),
});
exports.langQuerySchema = zod_1.z.object({
    lang: zod_1.z.enum(["en", "ar"]).optional(),
});
