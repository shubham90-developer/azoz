"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateWorkProcessSchema = void 0;
const zod_1 = require("zod");
const interface_1 = require("./interface");
const localizedString = zod_1.z.object({
    en: zod_1.z.string().trim().min(1, "English value is required"),
    ar: zod_1.z.string().trim().min(1, "Arabic value is required"),
});
const stepSchema = zod_1.z.object({
    icon: zod_1.z.enum(interface_1.WORK_PROCESS_ICONS),
    title: localizedString,
    text: localizedString,
});
// Every part is optional. A part that is sent replaces the saved one.
exports.updateWorkProcessSchema = zod_1.z.object({
    label: localizedString.optional(),
    watermark: localizedString.optional(),
    title: localizedString.optional(),
    description: localizedString.optional(),
    stepLabel: localizedString.optional(),
    steps: zod_1.z
        .array(stepSchema)
        .min(1, "At least one step is required")
        .max(6, "At most 6 steps are allowed")
        .optional(),
});
