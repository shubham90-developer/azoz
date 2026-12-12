"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateCounter = exports.getCounter = void 0;
const model_1 = require("./model");
const validation_1 = require("./validation");
const upload_1 = require("../../middlewares/upload");
const LANGS = ["en", "ar"];
const IMAGE_FOLDER = "audit-website/counter/image";
const l = (en, ar) => ({ en, ar });
// Default content, inserted only when the collection is empty.
// The Arabic text is a translation. Have a native speaker check it.
const DEFAULT_DATA = {
    label: l("Trusted by Leading Brands", "موثوق من العلامات الرائدة"),
    title: l("Milestones that We Are Proud of Reaching", "إنجازات نفخر بتحقيقها"),
    image: { en: [], ar: [] },
    stats: [
        {
            icon: "handshake",
            value: 20,
            suffix: "+",
            label: l("Years of Experience", "سنة من الخبرة"),
        },
        {
            icon: "building",
            value: 7000,
            suffix: "+",
            label: l("Completed Projects", "مشروع مكتمل"),
        },
        {
            icon: "star",
            value: 4000,
            suffix: "+",
            label: l("Satisfied Clients", "عميل راضٍ"),
        },
        {
            icon: "globe",
            value: 3,
            suffix: "",
            label: l("Worldwide Branches", "فروع حول العالم"),
        },
    ],
};
const getOrCreate = async () => {
    const existing = await model_1.Counter.findOne();
    if (existing)
        return existing;
    return model_1.Counter.create(DEFAULT_DATA);
};
const zodMessage = (error) => error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ");
// Multipart bodies send nested objects as JSON strings. Parse them back
// so the Zod schema receives the structure it expects.
const normalizeBody = (body) => {
    const out = {};
    for (const [key, value] of Object.entries(body)) {
        if (typeof value === "string" && /^[\[{]/.test(value.trim())) {
            try {
                out[key] = JSON.parse(value);
                continue;
            }
            catch {
                // not valid JSON, keep the raw string and let validation report it
            }
        }
        out[key] = value;
    }
    return out;
};
const filesFor = (req, name) => {
    const f = req.files;
    if (!f)
        return [];
    if (Array.isArray(f))
        return f.filter((x) => x.fieldname === name);
    return f[name] ?? [];
};
// GET /api/counter  (public)
const getCounter = async (_req, res) => {
    try {
        const data = await getOrCreate();
        res.status(200).json({ status: "success", data });
    }
    catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
};
exports.getCounter = getCounter;
// PATCH /api/counter  (multipart/form-data)
// A part that is sent replaces the saved one. imageEn / imageAr replace the photo.
const updateCounter = async (req, res) => {
    try {
        const parsed = validation_1.updateCounterSchema.safeParse(normalizeBody(req.body));
        if (!parsed.success) {
            res
                .status(400)
                .json({ status: "error", message: zodMessage(parsed.error) });
            return;
        }
        const doc = await getOrCreate();
        const toDelete = [];
        doc.set(parsed.data);
        for (const lang of LANGS) {
            const selected = filesFor(req, lang === "en" ? "imageEn" : "imageAr");
            if (!selected.length)
                continue;
            const uploaded = await (0, upload_1.uploadMany)(selected.slice(0, 1), IMAGE_FOLDER, "image");
            const current = doc.get(`image.${lang}`) ?? [];
            toDelete.push(...current.map((m) => m.publicId).filter(Boolean));
            doc.set(`image.${lang}`, uploaded.map((m) => ({ url: m.url, publicId: m.publicId })));
        }
        await doc.save();
        await Promise.allSettled(toDelete.map((id) => (0, upload_1.deleteFromCloudinary)(id, "image")));
        res.status(200).json({ status: "success", data: doc });
    }
    catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
};
exports.updateCounter = updateCounter;
