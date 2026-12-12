"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteBanner = exports.updateBanner = exports.getAllBanners = exports.createBanner = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const banner_mode_1 = require("./banner.mode");
const banner_validation_1 = require("./banner.validation");
const upload_1 = require("../../middlewares/upload");
const LANGS = ["en", "ar"];
// which multer field / Cloudinary folder / resource type belongs to each media key
const MEDIA = [
    {
        key: "bgImages",
        type: "image",
        folder: "audit-website/banner/images",
        fields: { en: "bgImagesEn", ar: "bgImagesAr" },
    },
    {
        key: "bgVideos",
        type: "video",
        folder: "audit-website/banner/videos",
        fields: { en: "bgVideosEn", ar: "bgVideosAr" },
    },
];
// Default content used when the collection is empty.
// Values come from the current hero section. Media starts empty,
// so upload real images and videos through PATCH.
const DEFAULT_BANNER = {
    eyebrow: {
        en: "Altharwaneya Interior Solutions",
        ar: "الثروانية للحلول الداخلية",
    },
    titleStart: {
        en: "Altharwaneya Interior Solutions",
        ar: "الثروانية للحلول الداخلية",
    },
    titleHighlight: {
        en: "Azoz Operable ,",
        ar: "عزوز للجدران المتحركة ،",
    },
    titleEnd: { en: "Wall UAE", ar: "الإمارات" },
    description: {
        en: "Innovative acoustic walls and intelligent space management solutions across the UAE & GCC.",
        ar: "جدران صوتية مبتكرة وحلول ذكية لإدارة المساحات في جميع أنحاء الإمارات ودول مجلس التعاون الخليجي.",
    },
    cta: {
        label: { en: "Explore Our Services", ar: "اكتشف خدماتنا" },
        href: { en: "/services", ar: "/ar/services" },
    },
    sideNote: {
        en: "Innovative acoustic walls and intelligent space management.",
        ar: "جدران صوتية مبتكرة وإدارة ذكية للمساحات.",
    },
    stats: [
        {
            value: { en: "1,000+", ar: "+1,000" },
            label: { en: "Skilled Professionals", ar: "محترف ماهر" },
        },
        {
            value: { en: "3,100+", ar: "+3,100" },
            label: { en: "Clients Served", ar: "عميل تمت خدمته" },
        },
        {
            value: { en: "31+", ar: "+31" },
            label: {
                en: "Years in Operable Wall",
                ar: "عامًا في مجال الجدران المتحركة",
            },
        },
    ],
    verticalText: {
        en: "Altharwaneya Interior Solutions – Azoz Operable Wall UAE",
        ar: "الثروانية للحلول الداخلية – عزوز للجدران المتحركة الإمارات",
    },
    order: 0,
};
const emptyMedia = () => ({ en: [], ar: [] });
// Inserts the default banner only when the collection is empty
const ensureDefaultBanner = async () => {
    const exists = await banner_mode_1.Banner.exists({});
    if (exists)
        return;
    await banner_mode_1.Banner.create({
        ...DEFAULT_BANNER,
        bgImages: emptyMedia(),
        bgVideos: emptyMedia(),
    });
};
const zodMessage = (error) => error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ");
// Multipart bodies send nested objects as JSON strings. Parse them back
// so the Zod schemas receive the structure they expect.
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
// POST /api/banners  (multipart/form-data)
const createBanner = async (req, res) => {
    try {
        const parsed = banner_validation_1.createBannerSchema.safeParse(normalizeBody(req.body));
        if (!parsed.success) {
            res
                .status(400)
                .json({ status: "error", message: zodMessage(parsed.error) });
            return;
        }
        const files = req.files;
        const media = {};
        for (const m of MEDIA) {
            media[m.key] = { en: [], ar: [] };
            for (const lang of LANGS) {
                media[m.key][lang] = await (0, upload_1.uploadMany)(files?.[m.fields[lang]], m.folder, m.type);
            }
        }
        const banner = await banner_mode_1.Banner.create({ ...parsed.data, ...media });
        res.status(201).json({ status: "success", data: banner });
    }
    catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
};
exports.createBanner = createBanner;
// GET /api/banners
// Creates the default banner first if none exists yet
const getAllBanners = async (_req, res) => {
    try {
        await ensureDefaultBanner();
        const banners = await banner_mode_1.Banner.find().sort({ order: 1, createdAt: 1 });
        res
            .status(200)
            .json({ status: "success", results: banners.length, data: banners });
    }
    catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
};
exports.getAllBanners = getAllBanners;
// PATCH /api/banners/:id  (multipart/form-data)
// new files are added to existing media, removePublicIds deletes old ones
const updateBanner = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose_1.default.isValidObjectId(id)) {
            res.status(400).json({ status: "error", message: "Invalid banner id" });
            return;
        }
        const parsed = banner_validation_1.updateBannerSchema.safeParse(normalizeBody(req.body));
        if (!parsed.success) {
            res
                .status(400)
                .json({ status: "error", message: zodMessage(parsed.error) });
            return;
        }
        const banner = await banner_mode_1.Banner.findById(id);
        if (!banner) {
            res.status(404).json({ status: "error", message: "Banner not found" });
            return;
        }
        const { removePublicIds, ...textFields } = parsed.data;
        const files = req.files;
        const toDelete = [];
        banner.set(textFields);
        for (const m of MEDIA) {
            for (const lang of LANGS) {
                const current = banner.get(`${m.key}.${lang}`) ?? [];
                const keep = current.filter((x) => !removePublicIds.includes(x.publicId));
                current
                    .filter((x) => removePublicIds.includes(x.publicId))
                    .forEach((x) => toDelete.push({ publicId: x.publicId, type: m.type }));
                const added = await (0, upload_1.uploadMany)(files?.[m.fields[lang]], m.folder, m.type);
                banner.set(`${m.key}.${lang}`, [...keep, ...added].map((x) => ({
                    url: x.url,
                    publicId: x.publicId,
                })));
            }
        }
        await banner.save();
        await Promise.allSettled(toDelete.map((x) => (0, upload_1.deleteFromCloudinary)(x.publicId, x.type)));
        res.status(200).json({ status: "success", data: banner });
    }
    catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
};
exports.updateBanner = updateBanner;
// DELETE /api/banners/:id  (also deletes its media from Cloudinary)
const deleteBanner = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose_1.default.isValidObjectId(id)) {
            res.status(400).json({ status: "error", message: "Invalid banner id" });
            return;
        }
        const banner = await banner_mode_1.Banner.findByIdAndDelete(id);
        if (!banner) {
            res.status(404).json({ status: "error", message: "Banner not found" });
            return;
        }
        const jobs = [];
        for (const m of MEDIA) {
            for (const lang of LANGS) {
                const items = banner.get(`${m.key}.${lang}`) ?? [];
                items.forEach((x) => jobs.push((0, upload_1.deleteFromCloudinary)(x.publicId, m.type)));
            }
        }
        await Promise.allSettled(jobs);
        res.status(200).json({ status: "success", message: "Banner deleted" });
    }
    catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
};
exports.deleteBanner = deleteBanner;
