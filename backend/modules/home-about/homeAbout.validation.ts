import { z } from "zod";
import { IMAGE_COUNT, MAX_CHIPS, MAX_PARAGRAPHS } from "./homeAbout.interface";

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

// Every field optional, so a partial update is safe
export const updateHomeAboutSchema = z
  .object({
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
