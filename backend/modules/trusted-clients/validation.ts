import { z } from "zod";

const localizedString = z.object({
  en: z.string().trim().min(1, "English value is required"),
  ar: z.string().trim().min(1, "Arabic value is required"),
});

// Everything is optional on update. Logos arrive as files, not in the body.
export const updateTrustedClientsSchemaPartial = z.object({
  trustedLabel: localizedString.optional(),
  count: localizedString.optional(),
  countLabel: localizedString.optional(),
  linkLabel: localizedString.optional(),
  linkHref: z.string().trim().min(1, "Link is required").optional(),

  // publicIds of existing logos to delete (form-data sends one string or many)
  removePublicIds: z
    .union([z.string(), z.array(z.string())])
    .optional()
    .transform((v) => (v === undefined ? [] : Array.isArray(v) ? v : [v])),
});
