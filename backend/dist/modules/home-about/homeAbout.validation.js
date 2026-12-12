"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateHomeAboutSchema = void 0;
const zod_1 = require("zod");
const homeAbout_interface_1 = require("./homeAbout.interface");
// Both languages are required whenever a field is sent
const shortText = zod_1.z.object({
    en: zod_1.z.string().trim().min(1, "English value is required").max(300),
    ar: zod_1.z.string().trim().min(1, "Arabic value is required").max(300),
});
const longText = zod_1.z.object({
    en: zod_1.z.string().trim().min(1, "English value is required").max(3000),
    ar: zod_1.z.string().trim().min(1, "Arabic value is required").max(3000),
});
// Only safe link targets: a path, an anchor or an http(s) URL (blocks javascript: links)
const safeHref = zod_1.z
    .string()
    .trim()
    .min(1, "Link is required")
    .max(300, "Link is too long")
    .refine((v) => /^(\/|#|https?:\/\/)/i.test(v), {
    message: "Link must start with /, # or http(s)://",
});
const button = zod_1.z.object({
    label: shortText,
    href: safeHref,
});
// Images are not part of this body. Files arrive as "image0" and "image1".
const imageText = zod_1.z.object({
    alt: shortText,
});
const head = { badge: shortText, title: shortText };
const card = zod_1.z.object({ title: shortText, text: longText });
const optionalUrl = zod_1.z
    .string()
    .trim()
    .max(300)
    .refine((v) => !v || /^https?:\/\//i.test(v), "LinkedIn must start with http(s)://");
const optionalEmail = zod_1.z.union([zod_1.z.literal(""), zod_1.z.email("Invalid email")]);
// Every field optional, so a partial update is safe
exports.updateHomeAboutSchema = zod_1.z
    .object({
    seo: zod_1.z.object({
        title: zod_1.z.string().trim().min(1).max(100),
        description: zod_1.z.string().trim().min(1).max(300),
    }),
    breadcrumb: zod_1.z.object({
        eyebrow: shortText,
        title: shortText,
        accent: shortText,
        homeLabel: shortText,
        currentLabel: shortText,
    }),
    overview: zod_1.z.object({
        ...head,
        description: longText,
        cards: zod_1.z.array(card).max(homeAbout_interface_1.MAX_CARDS),
    }),
    values: zod_1.z.object({
        ...head,
        items: zod_1.z.array(card.extend({ icon: zod_1.z.enum(homeAbout_interface_1.ICONS) })).max(homeAbout_interface_1.MAX_VALUES),
    }),
    team: zod_1.z.object({
        ...head,
        description: longText,
        members: zod_1.z
            .array(zod_1.z.object({
            key: zod_1.z.string().min(1).max(60),
            name: shortText,
            role: shortText,
            linkedin: optionalUrl,
            email: optionalEmail,
        }))
            .max(homeAbout_interface_1.MAX_MEMBERS),
    }),
    badge: shortText,
    title: shortText,
    paragraphs: zod_1.z
        .array(longText)
        .min(1, "Add at least one paragraph")
        .max(homeAbout_interface_1.MAX_PARAGRAPHS, `Up to ${homeAbout_interface_1.MAX_PARAGRAPHS} paragraphs`),
    chips: zod_1.z.array(shortText).max(homeAbout_interface_1.MAX_CHIPS, `Up to ${homeAbout_interface_1.MAX_CHIPS} chips`),
    experience: zod_1.z.object({
        value: zod_1.z.object({
            en: zod_1.z.string().trim().min(1, "English value is required").max(20),
            ar: zod_1.z.string().trim().min(1, "Arabic value is required").max(20),
        }),
        label: shortText,
    }),
    primaryButton: button,
    secondaryButton: button,
    images: zod_1.z
        .array(imageText)
        .length(homeAbout_interface_1.IMAGE_COUNT, `Exactly ${homeAbout_interface_1.IMAGE_COUNT} images are required`),
})
    .partial();
