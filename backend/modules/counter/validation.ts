import { z } from "zod";
import { COUNTER_ICONS } from "./interface";

const localizedString = z.object({
  en: z.string().trim().min(1, "English value is required"),
  ar: z.string().trim().min(1, "Arabic value is required"),
});

const statSchema = z.object({
  icon: z.enum(COUNTER_ICONS),
  value: z.coerce
    .number()
    .min(0, "Number cannot be negative")
    .max(1_000_000_000),
  suffix: z.string().trim().max(5, "Suffix is too long").default(""),
  label: localizedString,
});

// Every part is optional. A part that is sent replaces the saved one.
// The photo arrives as a file (imageEn, imageAr), not in the body.
export const updateCounterSchema = z.object({
  label: localizedString.optional(),
  title: localizedString.optional(),
  stats: z
    .array(statSchema)
    .min(1, "At least one stat is required")
    .max(6, "At most 6 stats are allowed")
    .optional(),
});
