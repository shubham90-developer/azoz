"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateTrustedClientsSchemaPartial = void 0;
const zod_1 = require("zod");
const localizedString = zod_1.z.object({
    en: zod_1.z.string().trim().min(1, "English value is required"),
    ar: zod_1.z.string().trim().min(1, "Arabic value is required"),
});
// Everything is optional on update. Logos arrive as files, not in the body.
exports.updateTrustedClientsSchemaPartial = zod_1.z.object({
    trustedLabel: localizedString.optional(),
    count: localizedString.optional(),
    countLabel: localizedString.optional(),
    linkLabel: localizedString.optional(),
    linkHref: zod_1.z.string().trim().min(1, "Link is required").optional(),
    // publicIds of existing logos to delete (form-data sends one string or many)
    removePublicIds: zod_1.z
        .union([zod_1.z.string(), zod_1.z.array(zod_1.z.string())])
        .optional()
        .transform((v) => (v === undefined ? [] : Array.isArray(v) ? v : [v])),
});
