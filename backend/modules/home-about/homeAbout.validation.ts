import { z } from "zod";
import {
  ICONS,
  IMAGE_COUNT,
  MAX_CARDS,
  MAX_CHIPS,
  MAX_MEMBERS,
  MAX_PARAGRAPHS,
  MAX_VALUES,
} from "./homeAbout.interface";

// Both languages are required whenever a field is sent
const shortText = z.object({
  en: z.string().trim().min(1, "English value is required").max(300),
  ar: z.string().trim().min(1, "Arabic value is required").max(300),
});

const longText = z.object({
  en: z.string().trim().min(1, "English value is required").max(3000),
  ar: z.string().trim().min(1, "Arabic value is required").max(3000),
});

// Only safe link targets: a path, an anchor or an http(s) URL (blocks javascript: links)
const safeHref = z
  .string()
  .trim()
  .min(1, "Link is required")
  .max(300, "Link is too long")
  .refine((v) => /^(\/|#|https?:\/\/)/i.test(v), {
    message: "Link must start with /, # or http(s)://",
  });

const button = z.object({
  label: shortText,
  href: safeHref,
});

// Images are not part of this body. Files arrive as "image0" and "image1".
const imageText = z.object({
  alt: shortText,
});

const head = { badge: shortText, title: shortText };
const card = z.object({ title: shortText, text: longText });
const optionalUrl = z
  .string()
  .trim()
  .max(300)
  .refine(
    (v) => !v || /^https?:\/\//i.test(v),
    "LinkedIn must start with http(s)://",
  );
const optionalEmail = z.union([z.literal(""), z.email("Invalid email")]);

// Every field optional, so a partial update is safe
export const updateHomeAboutSchema = z
  .object({
    seo: z.object({
      title: z.string().trim().min(1).max(100),
      description: z.string().trim().min(1).max(300),
    }),
    breadcrumb: z.object({
      eyebrow: shortText,
      title: shortText,
      accent: shortText,
      homeLabel: shortText,
      currentLabel: shortText,
    }),
    overview: z.object({
      ...head,
      description: longText,
      cards: z.array(card).max(MAX_CARDS),
    }),
    values: z.object({
      ...head,
      items: z.array(card.extend({ icon: z.enum(ICONS) })).max(MAX_VALUES),
    }),
    team: z.object({
      ...head,
      description: longText,
      members: z
        .array(
          z.object({
            key: z.string().min(1).max(60),
            name: shortText,
            role: shortText,
            linkedin: optionalUrl,
            email: optionalEmail,
          }),
        )
        .max(MAX_MEMBERS),
    }),
    badge: shortText,
    title: shortText,
    paragraphs: z
      .array(longText)
      .min(1, "Add at least one paragraph")
      .max(MAX_PARAGRAPHS, `Up to ${MAX_PARAGRAPHS} paragraphs`),
    chips: z.array(shortText).max(MAX_CHIPS, `Up to ${MAX_CHIPS} chips`),
    experience: z.object({
      value: z.object({
        en: z.string().trim().min(1, "English value is required").max(20),
        ar: z.string().trim().min(1, "Arabic value is required").max(20),
      }),
      label: shortText,
    }),
    primaryButton: button,
    secondaryButton: button,
    images: z
      .array(imageText)
      .length(IMAGE_COUNT, `Exactly ${IMAGE_COUNT} images are required`),
  })
  .partial();

export type UpdateHomeAboutInput = z.infer<typeof updateHomeAboutSchema>;
