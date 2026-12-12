"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateCounterSchema = void 0;
const zod_1 = require("zod");
const interface_1 = require("./interface");
const localizedString = zod_1.z.object({
    en: zod_1.z.string().trim().min(1, "English value is required"),
    ar: zod_1.z.string().trim().min(1, "Arabic value is required"),
});
const statSchema = zod_1.z.object({
    icon: zod_1.z.enum(interface_1.COUNTER_ICONS),
    value: zod_1.z.coerce
        .number()
        .min(0, "Number cannot be negative")
        .max(1_000_000_000),
    suffix: zod_1.z.string().trim().max(5, "Suffix is too long").default(""),
    label: localizedString,
});
// Every part is optional. A part that is sent replaces the saved one.
// The photo arrives as a file (imageEn, imageAr), not in the body.
exports.updateCounterSchema = zod_1.z.object({
    label: localizedString.optional(),
    title: localizedString.optional(),
    stats: zod_1.z
        .array(statSchema)
        .min(1, "At least one stat is required")
        .max(6, "At most 6 stats are allowed")
        .optional(),
});
