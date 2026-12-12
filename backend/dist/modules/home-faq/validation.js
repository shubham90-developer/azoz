"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateHomeFaqSchema = exports.parseYoutubeId = void 0;
const zod_1 = require("zod");
const localizedString = zod_1.z.object({
    en: zod_1.z.string().trim().min(1, "English value is required"),
    ar: zod_1.z.string().trim().min(1, "Arabic value is required"),
});
// Accepts a plain 11-character id or any common YouTube link
// (watch?v=, youtu.be/, /embed/, /shorts/) and keeps only the id.
const ID_RE = /^[A-Za-z0-9_-]{11}$/;
const parseYoutubeId = (input) => {
    const value = input.trim();
    if (ID_RE.test(value))
        return value;
    try {
        const url = new URL(value.startsWith("http") ? value : `https://${value}`);
        const host = url.hostname.replace(/^www\./, "");
        let id = null;
        if (host === "youtu.be") {
            id = url.pathname.split("/")[1] ?? null;
        }
        else if (host === "youtube.com" ||
            host === "m.youtube.com" ||
            host === "youtube-nocookie.com") {
            id =
                url.searchParams.get("v") ??
                    url.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] ??
                    null;
        }
        return id && ID_RE.test(id) ? id : null;
    }
    catch {
        return null;
    }
};
exports.parseYoutubeId = parseYoutubeId;
const youtubeId = zod_1.z
    .string()
    .trim()
    .min(1, "Video link is required")
    .transform((v, ctx) => {
    const id = (0, exports.parseYoutubeId)(v);
    if (!id) {
        ctx.addIssue({
            code: "custom",
            message: "Enter a valid YouTube link or 11-character video id",
        });
        return zod_1.z.NEVER;
    }
    return id;
});
const question = zod_1.z.object({
    _id: zod_1.z.string().optional(), // ignored, the database keeps its own ids
    question: localizedString,
    answer: localizedString,
    isActive: zod_1.z.boolean().default(true),
});
const category = zod_1.z.object({
    _id: zod_1.z.string().optional(),
    name: localizedString,
    isActive: zod_1.z.boolean().default(true),
    questions: zod_1.z
        .array(question)
        .max(50, "At most 50 questions per category")
        .default([]),
});
const video = zod_1.z.object({
    youtubeId: zod_1.z.object({ en: youtubeId, ar: youtubeId }),
    introLabel: localizedString,
    caption: localizedString,
    playLabel: localizedString,
});
// Every part is optional. A part that is sent replaces the saved one.
// The poster images arrive as files (posterEn, posterAr), not in the body.
exports.updateHomeFaqSchema = zod_1.z.object({
    label: localizedString.optional(),
    title: localizedString.optional(),
    description: localizedString.optional(),
    tabsLabel: localizedString.optional(),
    video: video.optional(),
    categories: zod_1.z.array(category).max(12, "At most 12 categories").optional(),
});
