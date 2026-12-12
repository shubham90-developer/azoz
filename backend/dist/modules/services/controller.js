"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteService = exports.updateService = exports.createService = exports.getAdminServices = exports.getServiceById = exports.getServices = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const model_1 = require("./model");
const validation_1 = require("./validation");
const upload_1 = require("../../middlewares/upload");
const LANGS = ["en", "ar"];
const FOLDER = "audit-website/services/images";
// Single-image slots. Multer field names are <key>En and <key>Ar (e.g. cardImageEn).
const SINGLE_MEDIA = ["cardImage", "heroImage", "seoImage"];
const suffix = (lang) => (lang === "en" ? "En" : "Ar");
/* ---------- helpers ---------- */
const zodMessage = (error) => error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ");
// Multipart bodies send nested objects as JSON strings. Parse them back
// so the Zod schemas receive the structure they expect.
const normalizeBody = (body) => {
    const out = {};
    for (const [key, value] of Object.entries(body ?? {})) {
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
// upload.any() puts every file in one array
const getFiles = (req) => Array.isArray(req.files) ? req.files : [];
const plainMedia = (items = []) => items.map((m) => ({ url: m.url, publicId: m.publicId ?? "" }));
const ids = (items) => items.map((m) => m.publicId).filter(Boolean);
// Uploads the first image sent under `fieldName`. `uploaded` remembers what was
// stored so it can be removed again if the request fails later.
const uploadField = async (files, fieldName, uploaded) => {
    const selected = files
        .filter((f) => f.fieldname === fieldName && f.mimetype.startsWith("image/"))
        .slice(0, 1);
    if (!selected.length)
        return [];
    const result = plainMedia(await (0, upload_1.uploadMany)(selected, FOLDER, "image"));
    uploaded.push(...ids(result));
    return result;
};
const removeFromCloudinary = (publicIds) => Promise.allSettled(publicIds.map((id) => (0, upload_1.deleteFromCloudinary)(id, "image")));
// Finds every publicId inside a document (used when deleting a service)
const collectPublicIds = (value, out = []) => {
    if (Array.isArray(value)) {
        value.forEach((v) => collectPublicIds(v, out));
    }
    else if (value && typeof value === "object") {
        if (typeof value.publicId === "string" && value.publicId) {
            out.push(value.publicId);
        }
        Object.values(value).forEach((v) => collectPublicIds(v, out));
    }
    return out;
};
const toPlain = (doc) => {
    const plain = JSON.parse(JSON.stringify(doc));
    if (Array.isArray(plain))
        plain.forEach((p) => delete p.__v);
    else if (plain)
        delete plain.__v;
    return plain;
};
// { en, ar } -> the value for one language. If that language is empty
// (e.g. no Arabic image uploaded) it falls back to English.
const localize = (value, lang) => {
    if (Array.isArray(value))
        return value.map((v) => localize(v, lang));
    if (value && typeof value === "object") {
        const keys = Object.keys(value);
        if (keys.length === 2 && "en" in value && "ar" in value) {
            const picked = value[lang];
            const empty = picked === undefined ||
                picked === "" ||
                (Array.isArray(picked) && picked.length === 0);
            return empty ? value.en : picked;
        }
        return Object.fromEntries(keys.map((k) => [k, localize(value[k], lang)]));
    }
    return value;
};
const send = (data, lang) => lang ? localize(data, lang) : data;
const handleError = (res, error) => {
    if (error?.code === 11000) {
        res.status(409).json({
            status: "error",
            message: "A service with this slug already exists",
        });
        return;
    }
    res.status(500).json({ status: "error", message: error.message });
};
const checkId = (id, res) => {
    if (mongoose_1.default.isValidObjectId(id))
        return true;
    res.status(400).json({ status: "error", message: "Invalid service id" });
    return false;
};
const readLang = (req, res) => {
    const parsed = validation_1.langQuerySchema.safeParse(req.query);
    if (!parsed.success) {
        res
            .status(400)
            .json({ status: "error", message: zodMessage(parsed.error) });
        return { ok: false };
    }
    return { ok: true, lang: parsed.data.lang };
};
/* ---------- public ---------- */
// GET /api/services?lang=en|ar
// Cards for the /services page and the "other services" carousel. Active services only.
const getServices = async (req, res) => {
    try {
        const q = readLang(req, res);
        if (!q.ok)
            return;
        const services = await model_1.Service.find({ isActive: true })
            .select("slug order card cardImage")
            .sort({ order: 1, createdAt: 1 });
        res.status(200).json({
            status: "success",
            results: services.length,
            data: send(toPlain(services), q.lang),
        });
    }
    catch (error) {
        handleError(res, error);
    }
};
exports.getServices = getServices;
// GET /api/services/:id?lang=en|ar
// Full detail page. Active services only.
const getServiceById = async (req, res) => {
    try {
        const id = String(req.params.id);
        if (!checkId(id, res))
            return;
        const q = readLang(req, res);
        if (!q.ok)
            return;
        const service = await model_1.Service.findOne({ _id: id, isActive: true });
        if (!service) {
            res.status(404).json({ status: "error", message: "Service not found" });
            return;
        }
        res
            .status(200)
            .json({ status: "success", data: send(toPlain(service), q.lang) });
    }
    catch (error) {
        handleError(res, error);
    }
};
exports.getServiceById = getServiceById;
/* ---------- admin (protected by requireAdmin in the route) ---------- */
// GET /api/services/admin
// Everything, including inactive services, with both languages.
const getAdminServices = async (_req, res) => {
    try {
        const services = await model_1.Service.find().sort({ order: 1, createdAt: 1 });
        res.status(200).json({
            status: "success",
            results: services.length,
            data: toPlain(services),
        });
    }
    catch (error) {
        handleError(res, error);
    }
};
exports.getAdminServices = getAdminServices;
// POST /api/services  (multipart/form-data)
const createService = async (req, res) => {
    const uploaded = [];
    try {
        const parsed = validation_1.createServiceSchema.safeParse(normalizeBody(req.body));
        if (!parsed.success) {
            res
                .status(400)
                .json({ status: "error", message: zodMessage(parsed.error) });
            return;
        }
        const files = getFiles(req);
        const { overviewPhotos = [], ...text } = parsed.data;
        const media = {};
        for (const key of SINGLE_MEDIA) {
            media[key] = { en: [], ar: [] };
            for (const lang of LANGS) {
                media[key][lang] = await uploadField(files, `${key}${suffix(lang)}`, uploaded);
            }
        }
        media.overviewPhotos = [];
        for (let i = 0; i < overviewPhotos.length; i++) {
            const image = { en: [], ar: [] };
            for (const lang of LANGS) {
                image[lang] = await uploadField(files, `overviewPhoto${suffix(lang)}_${i}`, uploaded);
            }
            media.overviewPhotos.push({
                alt: overviewPhotos[i].alt ?? { en: "", ar: "" },
                image,
            });
        }
        const service = await model_1.Service.create({ ...text, ...media });
        res.status(201).json({ status: "success", data: service });
    }
    catch (error) {
        await removeFromCloudinary(uploaded); // don't leave orphaned files behind
        handleError(res, error);
    }
};
exports.createService = createService;
// PATCH /api/services/:id  (multipart/form-data)
// - text sections that are sent replace the saved ones
// - a new file for an image slot replaces that slot's image
// - removePublicIds deletes existing images
// - to change the overview photos, send the whole `overviewPhotos` array
//   (existing photos with their _id, new ones without)
const updateService = async (req, res) => {
    const uploaded = [];
    try {
        const id = String(req.params.id);
        if (!checkId(id, res))
            return;
        const parsed = validation_1.updateServiceSchema.safeParse(normalizeBody(req.body));
        if (!parsed.success) {
            res
                .status(400)
                .json({ status: "error", message: zodMessage(parsed.error) });
            return;
        }
        const service = await model_1.Service.findById(id);
        if (!service) {
            res.status(404).json({ status: "error", message: "Service not found" });
            return;
        }
        const { removePublicIds, overviewPhotos, ...text } = parsed.data;
        const files = getFiles(req);
        const toDelete = [];
        service.set(text);
        // single image slots
        for (const key of SINGLE_MEDIA) {
            for (const lang of LANGS) {
                const path = `${key}.${lang}`;
                const current = plainMedia(service.get(path));
                const removed = current.filter((m) => removePublicIds.includes(m.publicId));
                let next = current.filter((m) => !removePublicIds.includes(m.publicId));
                toDelete.push(...ids(removed));
                const added = await uploadField(files, `${key}${suffix(lang)}`, uploaded);
                if (added.length) {
                    toDelete.push(...ids(next));
                    next = added;
                }
                service.set(path, next);
            }
        }
        // overview photos
        if (overviewPhotos) {
            const old = service.get("overviewPhotos") ?? [];
            const oldById = new Map(old.map((p) => [String(p._id), p]));
            const next = [];
            for (let i = 0; i < overviewPhotos.length; i++) {
                const item = overviewPhotos[i];
                const prev = item._id ? oldById.get(item._id) : undefined;
                const image = { en: [], ar: [] };
                for (const lang of LANGS) {
                    const current = plainMedia(prev?.image?.[lang]);
                    const removed = current.filter((m) => removePublicIds.includes(m.publicId));
                    let kept = current.filter((m) => !removePublicIds.includes(m.publicId));
                    toDelete.push(...ids(removed));
                    const added = await uploadField(files, `overviewPhoto${suffix(lang)}_${i}`, uploaded);
                    if (added.length) {
                        toDelete.push(...ids(kept));
                        kept = added;
                    }
                    image[lang] = kept;
                }
                next.push({
                    ...(prev ? { _id: prev._id } : {}),
                    alt: item.alt ?? prev?.alt ?? { en: "", ar: "" },
                    image,
                });
            }
            // photos that were left out of the array are deleted
            const keptIds = new Set(overviewPhotos.map((p) => p._id).filter(Boolean));
            old
                .filter((p) => !keptIds.has(String(p._id)))
                .forEach((p) => toDelete.push(...collectPublicIds(p)));
            service.set("overviewPhotos", next);
        }
        await service.save();
        await removeFromCloudinary(toDelete);
        res.status(200).json({ status: "success", data: service });
    }
    catch (error) {
        await removeFromCloudinary(uploaded);
        handleError(res, error);
    }
};
exports.updateService = updateService;
// DELETE /api/services/:id  (also deletes its images from Cloudinary)
const deleteService = async (req, res) => {
    try {
        const id = String(req.params.id);
        if (!checkId(id, res))
            return;
        const service = await model_1.Service.findByIdAndDelete(id);
        if (!service) {
            res.status(404).json({ status: "error", message: "Service not found" });
            return;
        }
        await removeFromCloudinary(collectPublicIds(toPlain(service)));
        res.status(200).json({ status: "success", message: "Service deleted" });
    }
    catch (error) {
        handleError(res, error);
    }
};
exports.deleteService = deleteService;
