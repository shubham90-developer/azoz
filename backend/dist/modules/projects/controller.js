"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteProject = exports.updateProject = exports.createProject = exports.updateProjectsSection = exports.getAdminProjectById = exports.getAdminProjects = exports.getProjectById = exports.getProjectsSection = exports.getProjects = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const model_1 = require("./model");
const validation_1 = require("./validation");
const interface_1 = require("./interface");
const defaults_1 = require("./defaults");
const upload_1 = require("../../middlewares/upload");
const LANGS = ["en", "ar"];
const FOLDER = "audit-website/projects/images";
const SECTION_SINGLETON = "projects-section";
// Single-image slots. Multer field names are <key>En and <key>Ar (e.g. cardImageEn).
const SINGLE_MEDIA = ["cardImage", "ctaImage", "seoImage"];
// Fields returned for grid tiles and the "Other Projects" sidebar
const LIST_FIELDS = "slug order isFeatured showOnHome title cardImage";
const suffix = (lang) => (lang === "en" ? "En" : "Ar");
// Gallery field name for tab i, e.g. tabImagesEn_0 (may hold several files)
const tabField = (lang, i) => `tabImages${suffix(lang)}_${i}`;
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
const imagesIn = (files, fieldName) => files.filter((f) => f.fieldname === fieldName && f.mimetype.startsWith("image/"));
const plainMedia = (items = []) => items.map((m) => ({ url: m.url, publicId: m.publicId ?? "" }));
const ids = (items) => items.map((m) => m.publicId).filter(Boolean);
// Uploads the images sent under `fieldName` (at most `max`). `uploaded` remembers
// what was stored so it can be removed again if the request fails later.
const uploadField = async (files, fieldName, uploaded, max = 1) => {
    const selected = imagesIn(files, fieldName).slice(0, max);
    if (!selected.length)
        return [];
    const result = plainMedia(await (0, upload_1.uploadMany)(selected, FOLDER, "image"));
    uploaded.push(...ids(result));
    return result;
};
const removeFromCloudinary = (publicIds) => Promise.allSettled(publicIds.map((id) => (0, upload_1.deleteFromCloudinary)(id, "image")));
// Finds every publicId inside a document (used when deleting a project or tab)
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
    const strip = (p) => {
        if (p) {
            delete p.__v;
            delete p.singleton;
        }
    };
    if (Array.isArray(plain))
        plain.forEach(strip);
    else
        strip(plain);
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
            message: "A project with this slug already exists",
        });
        return;
    }
    res.status(500).json({ status: "error", message: error.message });
};
const badRequest = (res, message) => {
    res.status(400).json({ status: "error", message });
};
const checkId = (id, res) => {
    if (mongoose_1.default.isValidObjectId(id))
        return true;
    badRequest(res, "Invalid project id");
    return false;
};
const readLang = (req, res) => {
    const parsed = validation_1.langQuerySchema.safeParse(req.query);
    if (!parsed.success) {
        badRequest(res, zodMessage(parsed.error));
        return { ok: false };
    }
    return { ok: true, lang: parsed.data.lang };
};
// Returns the one section document, creating it with the defaults the first time
const getSectionDoc = () => model_1.ProjectsSection.findOneAndUpdate({ singleton: SECTION_SINGLETON }, {
    $setOnInsert: {
        singleton: SECTION_SINGLETON,
        ...(0, defaults_1.makeDefaultProjectsSection)(),
    },
}, { upsert: true, returnDocument: "after", setDefaultsOnInsert: true });
// Rejects the request before anything is uploaded if a tab gallery would get too big.
// `kept` = images that stay for each tab/lang (0 for new tabs).
const galleryTooBig = (files, tabCount, kept) => {
    for (let i = 0; i < tabCount; i++) {
        for (const lang of LANGS) {
            const total = kept(i, lang) + imagesIn(files, tabField(lang, i)).length;
            if (total > interface_1.MAX_TAB_IMAGES) {
                return `tabs.${i}: at most ${interface_1.MAX_TAB_IMAGES} ${lang.toUpperCase()} images per tab (got ${total})`;
            }
        }
    }
    return null;
};
/* ---------- public ---------- */
// GET /api/projects?lang=en|ar&home=true&limit=6
// Grid tiles. Active projects only. home=true returns only "show on home" projects.
const getProjects = async (req, res) => {
    try {
        const parsed = validation_1.listQuerySchema.safeParse(req.query);
        if (!parsed.success)
            return badRequest(res, zodMessage(parsed.error));
        const { lang, home, limit } = parsed.data;
        const filter = { isActive: true };
        if (home === "true")
            filter.showOnHome = true;
        let query = model_1.Project.find(filter)
            .select(LIST_FIELDS)
            .sort({ order: 1, createdAt: 1 });
        if (limit)
            query = query.limit(limit);
        const projects = await query;
        res.status(200).json({
            status: "success",
            results: projects.length,
            data: send(toPlain(projects), lang),
        });
    }
    catch (error) {
        handleError(res, error);
    }
};
exports.getProjects = getProjects;
// GET /api/projects/section?lang=en|ar
// Header text above the grid (/projects page and home page).
const getProjectsSection = async (req, res) => {
    try {
        const q = readLang(req, res);
        if (!q.ok)
            return;
        const section = await getSectionDoc();
        res
            .status(200)
            .json({ status: "success", data: send(toPlain(section), q.lang) });
    }
    catch (error) {
        handleError(res, error);
    }
};
exports.getProjectsSection = getProjectsSection;
// GET /api/projects/:id?lang=en|ar
// Full detail page plus `related` (other active projects for the sidebar).
const getProjectById = async (req, res) => {
    try {
        const id = String(req.params.id);
        if (!checkId(id, res))
            return;
        const q = readLang(req, res);
        if (!q.ok)
            return;
        const project = await model_1.Project.findOne({ _id: id, isActive: true });
        if (!project) {
            res.status(404).json({ status: "error", message: "Project not found" });
            return;
        }
        const related = await model_1.Project.find({ isActive: true, _id: { $ne: id } })
            .select(LIST_FIELDS)
            .sort({ order: 1, createdAt: 1 })
            .limit(8);
        res.status(200).json({
            status: "success",
            data: send({ ...toPlain(project), related: toPlain(related) }, q.lang),
        });
    }
    catch (error) {
        handleError(res, error);
    }
};
exports.getProjectById = getProjectById;
/* ---------- admin ---------- */
// GET /api/projects/admin
// Everything, including inactive projects, with both languages.
const getAdminProjects = async (_req, res) => {
    try {
        const projects = await model_1.Project.find().sort({ order: 1, createdAt: 1 });
        res.status(200).json({
            status: "success",
            results: projects.length,
            data: toPlain(projects),
        });
    }
    catch (error) {
        handleError(res, error);
    }
};
exports.getAdminProjects = getAdminProjects;
// GET /api/projects/admin/:id  (both languages, even if inactive)
const getAdminProjectById = async (req, res) => {
    try {
        const id = String(req.params.id);
        if (!checkId(id, res))
            return;
        const project = await model_1.Project.findById(id);
        if (!project) {
            res.status(404).json({ status: "error", message: "Project not found" });
            return;
        }
        res.status(200).json({ status: "success", data: toPlain(project) });
    }
    catch (error) {
        handleError(res, error);
    }
};
exports.getAdminProjectById = getAdminProjectById;
// PATCH /api/projects/section  (JSON; send only the fields to change)
const updateProjectsSection = async (req, res) => {
    try {
        const parsed = validation_1.updateProjectsSectionSchema.safeParse(req.body ?? {});
        if (!parsed.success)
            return badRequest(res, zodMessage(parsed.error));
        const section = await getSectionDoc();
        section.set(parsed.data);
        await section.save();
        res.status(200).json({ status: "success", data: toPlain(section) });
    }
    catch (error) {
        handleError(res, error);
    }
};
exports.updateProjectsSection = updateProjectsSection;
// POST /api/projects  (multipart/form-data)
// Text: slug, order, isActive, isFeatured, showOnHome, title, tabs, labels, cta, seo
// Files: cardImageEn/Ar, ctaImageEn/Ar, seoImageEn/Ar, tabImagesEn_<i> / tabImagesAr_<i>
const createProject = async (req, res) => {
    const uploaded = [];
    try {
        const parsed = validation_1.createProjectSchema.safeParse(normalizeBody(req.body));
        if (!parsed.success)
            return badRequest(res, zodMessage(parsed.error));
        const files = getFiles(req);
        const { tabs, ...text } = parsed.data;
        const tooBig = galleryTooBig(files, tabs.length, () => 0);
        if (tooBig)
            return badRequest(res, tooBig);
        const media = {};
        for (const key of SINGLE_MEDIA) {
            media[key] = { en: [], ar: [] };
            for (const lang of LANGS) {
                media[key][lang] = await uploadField(files, `${key}${suffix(lang)}`, uploaded);
            }
        }
        const tabDocs = [];
        for (let i = 0; i < tabs.length; i++) {
            const { _id: _ignored, ...tabText } = tabs[i];
            const images = { en: [], ar: [] };
            for (const lang of LANGS) {
                images[lang] = await uploadField(files, tabField(lang, i), uploaded, interface_1.MAX_TAB_IMAGES);
            }
            tabDocs.push({ ...tabText, images });
        }
        const project = await model_1.Project.create({ ...text, ...media, tabs: tabDocs });
        res.status(201).json({ status: "success", data: toPlain(project) });
    }
    catch (error) {
        await removeFromCloudinary(uploaded); // don't leave orphaned files behind
        handleError(res, error);
    }
};
exports.createProject = createProject;
// PATCH /api/projects/:id  (multipart/form-data)
// - text parts that are sent replace the saved ones
// - a new file for a single image slot replaces that slot's image
// - new tab images are ADDED to that tab's gallery (up to MAX_TAB_IMAGES)
// - removePublicIds deletes existing images (single slots or gallery)
// - to change tabs, send the whole `tabs` array (existing tabs with their _id,
//   new ones without). Tabs left out are deleted together with their images.
const updateProject = async (req, res) => {
    const uploaded = [];
    try {
        const id = String(req.params.id);
        if (!checkId(id, res))
            return;
        const parsed = validation_1.updateProjectSchema.safeParse(normalizeBody(req.body));
        if (!parsed.success)
            return badRequest(res, zodMessage(parsed.error));
        const project = await model_1.Project.findById(id);
        if (!project) {
            res.status(404).json({ status: "error", message: "Project not found" });
            return;
        }
        const { removePublicIds, tabs, ...text } = parsed.data;
        const files = getFiles(req);
        const toDelete = [];
        const oldTabs = project.get("tabs") ?? [];
        const oldTabById = new Map(oldTabs.map((t) => [String(t._id), t]));
        const keptImages = (tab, lang) => plainMedia(tab?.images?.[lang]).filter((m) => !removePublicIds.includes(m.publicId));
        // check gallery sizes before uploading anything
        if (tabs) {
            const tooBig = galleryTooBig(files, tabs.length, (i, lang) => {
                const prev = tabs[i]._id ? oldTabById.get(tabs[i]._id) : undefined;
                return keptImages(prev, lang).length;
            });
            if (tooBig)
                return badRequest(res, tooBig);
        }
        project.set(text);
        // single image slots
        for (const key of SINGLE_MEDIA) {
            for (const lang of LANGS) {
                const path = `${key}.${lang}`;
                const current = plainMedia(project.get(path));
                const removed = current.filter((m) => removePublicIds.includes(m.publicId));
                let next = current.filter((m) => !removePublicIds.includes(m.publicId));
                toDelete.push(...ids(removed));
                const added = await uploadField(files, `${key}${suffix(lang)}`, uploaded);
                if (added.length) {
                    toDelete.push(...ids(next));
                    next = added;
                }
                project.set(path, next);
            }
        }
        // tabs + galleries
        if (tabs) {
            const next = [];
            for (let i = 0; i < tabs.length; i++) {
                const { _id: tabId, ...tabText } = tabs[i];
                const prev = tabId ? oldTabById.get(tabId) : undefined;
                const images = { en: [], ar: [] };
                for (const lang of LANGS) {
                    const current = plainMedia(prev?.images?.[lang]);
                    toDelete.push(...ids(current.filter((m) => removePublicIds.includes(m.publicId))));
                    const kept = keptImages(prev, lang);
                    const added = await uploadField(files, tabField(lang, i), uploaded, interface_1.MAX_TAB_IMAGES - kept.length);
                    images[lang] = [...kept, ...added];
                }
                next.push({ ...(prev ? { _id: prev._id } : {}), ...tabText, images });
            }
            // tabs that were left out of the array are deleted with their images
            const keptIds = new Set(tabs.map((t) => t._id).filter(Boolean));
            oldTabs
                .filter((t) => !keptIds.has(String(t._id)))
                .forEach((t) => toDelete.push(...collectPublicIds(toPlain(t))));
            project.set("tabs", next);
        }
        else if (removePublicIds.length) {
            // gallery images removed without resending the tabs
            oldTabs.forEach((tab, i) => {
                for (const lang of LANGS) {
                    const current = plainMedia(tab.images?.[lang]);
                    toDelete.push(...ids(current.filter((m) => removePublicIds.includes(m.publicId))));
                    project.set(`tabs.${i}.images.${lang}`, keptImages(tab, lang));
                }
            });
        }
        await project.save();
        await removeFromCloudinary(toDelete);
        res.status(200).json({ status: "success", data: toPlain(project) });
    }
    catch (error) {
        await removeFromCloudinary(uploaded);
        handleError(res, error);
    }
};
exports.updateProject = updateProject;
// DELETE /api/projects/:id  (also deletes its images from Cloudinary)
const deleteProject = async (req, res) => {
    try {
        const id = String(req.params.id);
        if (!checkId(id, res))
            return;
        const project = await model_1.Project.findByIdAndDelete(id);
        if (!project) {
            res.status(404).json({ status: "error", message: "Project not found" });
            return;
        }
        await removeFromCloudinary(collectPublicIds(toPlain(project)));
        res.status(200).json({ status: "success", message: "Project deleted" });
    }
    catch (error) {
        handleError(res, error);
    }
};
exports.deleteProject = deleteProject;
