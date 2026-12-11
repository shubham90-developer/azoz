import { z } from "zod";
import { WORK_PROCESS_ICONS } from "./interface";

const localizedString = z.object({
  en: z.string().trim().min(1, "English value is required"),
  ar: z.string().trim().min(1, "Arabic value is required"),
});

const stepSchema = z.object({
  icon: z.enum(WORK_PROCESS_ICONS),
  title: localizedString,
  text: localizedString,
});

// Every part is optional. A part that is sent replaces the saved one.
export const updateWorkProcessSchema = z.object({
  label: localizedString.optional(),
  watermark: localizedString.optional(),
  title: localizedString.optional(),
  description: localizedString.optional(),
  stepLabel: localizedString.optional(),
  steps: z
    .array(stepSchema)
    .min(1, "At least one step is required")
    .max(6, "At most 6 steps are allowed")
    .optional(),
});
