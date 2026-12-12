"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateHomeAboutContent = exports.getHomeAboutContent = void 0;
const homeAbout_model_1 = require("./homeAbout.model");
const homeAbout_defaults_1 = require("./homeAbout.defaults");
const homeAbout_validation_1 = require("./homeAbout.validation");
const homeAbout_interface_1 = require("./homeAbout.interface");
const upload_1 = require("../../middlewares/upload");
const SINGLETON = "home-about";
const FOLDER = "azoz/home-about";
/* ---------- helpers ---------- */
const sendError = (res, status, message) => {
    res.status(status).json({ status: "error", message });
};
const errorMessage = (error) => error instanceof Error ? error.message : "Something went wrong";
const zodMessage = (error) => error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ");
// Multipart bodies send objects and arrays as JSON strings. Parse them back.
const normalizeBody = (body) => {
    const out = {};
    for (const [key, value] of Object.entries(body ?? {})) {
        if (typeof value === "string" && /^[\[{]/.test(value.trim())) {
            try {
                out[key] = JSON.parse(value);
                continue;
            }
            catch {
                // not valid JSON: keep the raw string, validation will report it
            }
        }
        out[key] = value;
    }
    return out;
};
// Returns the one document, creating it with the defaults the first time.
// Documents saved before the new sections existed get them added once.
const getHomeAbout = async () => {
    const doc = await homeAbout_model_1.HomeAbout.findOneAndUpdate({ singleton: SINGLETON }, { $setOnInsert: (0, homeAbout_defaults_1.makeDefaultHomeAbout)() }, { upsert: true, returnDocument: "after", setDefaultsOnInsert: true });
    const missing = homeAbout_interface_1.SECTION_KEYS.filter((key) => !doc?.get(key));
    if (!missing.length)
        return doc;
    const defaults = (0, homeAbout_defaults_1.makeAboutSections)();
    await Promise.all(missing.map((key) => homeAbout_model_1.HomeAbout.updateOne({ singleton: SINGLETON, [key]: { $exists: false } }, { $set: { [key]: defaults[key] } })));
    return homeAbout_model_1.HomeAbout.findOne({ singleton: SINGLETON });
};
// Deletes a Cloudinary file. Entries that were never uploaded are skipped.
const removeFromCloud = (image) => {
    if (!image?.publicId)
        return;
    void (0, upload_1.deleteFromCloudinary)(image.publicId, "image").catch(() => undefined);
};
/* ---------- public ---------- */
// GET /home-about
const getHomeAboutContent = async (_req, res) => {
    try {
        const doc = await getHomeAbout();
        if (!doc) {
            sendError(res, 404, "Content not found");
            return;
        }
        res.status(200).json({ status: "success", data: doc });
    }
    catch (error) {
        sendError(res, 500, errorMessage(error));
    }
};
exports.getHomeAboutContent = getHomeAboutContent;
/* ---------- admin (protected by requireAdmin in the route) ---------- */
// PATCH /home-about
// Body: multipart or JSON. Text fields are JSON strings in multipart.
// Optional files: "image0" (first picture) and "image1" (second picture).
const updateHomeAboutContent = async (req, res) => {
    const uploaded = Array.from({ length: homeAbout_interface_1.IMAGE_COUNT });
    const extraUploads = [];
    try {
        const parsed = homeAbout_validation_1.updateHomeAboutSchema.safeParse(normalizeBody(req.body));
        if (!parsed.success) {
            sendError(res, 400, zodMessage(parsed.error));
            return;
        }
        const doc = await getHomeAbout();
        if (!doc) {
            sendError(res, 404, "Content not found");
            return;
        }
        const d = parsed.data;
        if (d.badge)
            doc.badge = d.badge;
        if (d.title)
            doc.title = d.title;
        if (d.paragraphs)
            doc.paragraphs = d.paragraphs;
        if (d.chips)
            doc.chips = d.chips;
        if (d.experience)
            doc.experience = d.experience;
        if (d.primaryButton)
            doc.primaryButton = d.primaryButton;
        if (d.secondaryButton)
            doc.secondaryButton = d.secondaryButton;
        if (d.images) {
            d.images.forEach((img, i) => {
                doc.images[i].alt = img.alt;
            });
        }
        // New pictures: upload first, swap them in, remove the old files after saving
        const files = (req.files ?? {});
        const previous = Array.from({
            length: homeAbout_interface_1.IMAGE_COUNT,
        });
        if (Object.values(files).some((list) => list?.some((f) => !f.mimetype.startsWith("image/")))) {
            sendError(res, 400, "Only image files are allowed");
            return;
        }
        const uploadOne = async (field) => {
            const file = files[field]?.[0];
            if (!file)
                return undefined;
            const media = await (0, upload_1.uploadBuffer)(file.buffer, FOLDER, "image");
            extraUploads.push(media);
            return media;
        };
        const plain = (m) => ({
            url: m?.url ?? "",
            publicId: m?.publicId ?? "",
        });
        const replaced = [];
        if (d.seo)
            doc.seo = d.seo;
        if (d.overview)
            doc.overview = d.overview;
        if (d.values)
            doc.values = d.values;
        const newBanner = await uploadOne("breadcrumbImage");
        if (d.breadcrumb || newBanner) {
            const old = plain(doc.breadcrumb.image);
            const { eyebrow, title, accent, homeLabel, currentLabel } = d.breadcrumb ?? doc.breadcrumb;
            doc.breadcrumb = {
                eyebrow,
                title,
                accent,
                homeLabel,
                currentLabel,
                image: newBanner ?? old,
            };
            if (newBanner)
                replaced.push(old);
        }
        // memberPhoto<N> belongs to the Nth member sent in this request
        if (d.team) {
            const saved = new Map(doc.team.members.map((m) => [m.key, plain(m.photo)]));
            const members = [];
            for (const [i, m] of d.team.members.entries()) {
                const photo = (await uploadOne(`memberPhoto${i}`)) ?? saved.get(m.key) ?? plain();
                members.push({ ...m, photo });
            }
            const kept = new Set(members.map((m) => m.photo.publicId));
            saved.forEach((old) => {
                if (!kept.has(old.publicId))
                    replaced.push(old);
            });
            doc.team = { ...d.team, members };
        }
        for (let i = 0; i < homeAbout_interface_1.IMAGE_COUNT; i++) {
            const file = files[`image${i}`]?.[0];
            if (!file)
                continue;
            uploaded[i] = await (0, upload_1.uploadBuffer)(file.buffer, FOLDER, "image");
            previous[i] = {
                url: doc.images[i].image.url,
                publicId: doc.images[i].image.publicId,
            };
            doc.images[i].image = uploaded[i];
        }
        await doc.save();
        replaced.forEach(removeFromCloud);
        previous.forEach((old, i) => {
            if (uploaded[i])
                removeFromCloud(old);
        });
        res.status(200).json({ status: "success", data: doc });
    }
    catch (error) {
        // do not keep orphaned pictures if the save failed
        [...uploaded, ...extraUploads].forEach((img) => removeFromCloud(img));
        sendError(res, 500, errorMessage(error));
    }
};
exports.updateHomeAboutContent = updateHomeAboutContent;
