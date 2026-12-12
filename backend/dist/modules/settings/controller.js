"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateSettings = exports.getSettings = void 0;
const zod_1 = require("zod");
const model_1 = require("./model");
const upload_1 = require("../../middlewares/upload");
const FILTER = { singleton: "site-settings" };
const text = zod_1.z.string().max(3000);
const localized = zod_1.z.object({ en: text, ar: text });
// blocks javascript: and data: links
const href = zod_1.z
    .string()
    .trim()
    .max(1000)
    .refine((v) => !v || /^(\/|#|https?:\/\/|mailto:|tel:)/i.test(v), "Invalid link: start with /, # or http(s)://");
const links = zod_1.z.array(zod_1.z.object({ label: localized, href })).max(20);
const shape = {
    socials: zod_1.z.object(Object.fromEntries(model_1.socialKeys.map((k) => [k, href.default("")]))),
    serviceCards: zod_1.z
        .array(zod_1.z.object({ label: localized, tag: localized, href, image: href }))
        .max(12),
};
model_1.localizedKeys.forEach((k) => (shape[k] = localized));
model_1.stringKeys.forEach((k) => (shape[k] = k.endsWith("Url") && k !== "mapEmbedUrl" ? href : text.trim()));
model_1.linkKeys.forEach((k) => (shape[k] = links));
const schema = zod_1.z.object(shape).partial();
// Creates the document once, and adds new fields to a document saved earlier.
// lean() reads the stored data without schema defaults, so missing fields are detected.
const getOrCreate = async () => {
    const raw = await model_1.SiteSettings.findOneAndUpdate(FILTER, { $setOnInsert: model_1.defaults }, { upsert: true, returnDocument: "after" }).lean();
    const missing = Object.entries(model_1.defaults).filter(([key]) => raw?.[key] === undefined);
    if (missing.length)
        await model_1.SiteSettings.updateOne(FILTER, { $set: Object.fromEntries(missing) });
    return model_1.SiteSettings.findOne(FILTER);
};
const getSettings = async (_req, res) => {
    try {
        res.json({ success: true, data: await getOrCreate() });
    }
    catch {
        res
            .status(500)
            .json({ success: false, message: "Unable to fetch settings" });
    }
};
exports.getSettings = getSettings;
const updateSettings = async (req, res) => {
    const uploaded = [];
    const fail = (status, message) => res.status(status).json({ success: false, message });
    try {
        let body = req.body;
        if (typeof body?.data === "string")
            body = JSON.parse(body.data);
        // accept the whole <iframe> code for the map and keep only its src
        if (typeof body?.mapEmbedUrl === "string")
            body.mapEmbedUrl =
                /src="([^"]+)"/.exec(body.mapEmbedUrl)?.[1] ?? body.mapEmbedUrl;
        const parsed = schema.safeParse(body);
        if (!parsed.success)
            return fail(400, parsed.error.issues
                .map((i) => `${i.path.join(".")}: ${i.message}`)
                .join(", "));
        const current = await getOrCreate();
        const update = { ...parsed.data };
        const files = (req.files ?? {});
        const replaced = [];
        for (const key of model_1.mediaKeys) {
            const file = files[key]?.[0];
            if (!file)
                continue;
            if (!file.mimetype.startsWith("image/"))
                return fail(400, "Only images are allowed");
            const result = await (0, upload_1.uploadBuffer)(file.buffer, "azoz/site-settings", "image");
            uploaded.push(result.publicId);
            update[key] = result;
            const old = current?.get(key)
                ?.publicId;
            if (old)
                replaced.push(old);
        }
        const data = await model_1.SiteSettings.findOneAndUpdate(FILTER, { $set: update }, { returnDocument: "after", runValidators: true });
        replaced.forEach((id) => void (0, upload_1.deleteFromCloudinary)(id, "image").catch(() => undefined));
        res.json({ success: true, message: "Settings updated", data });
    }
    catch {
        uploaded.forEach((id) => void (0, upload_1.deleteFromCloudinary)(id, "image").catch(() => undefined));
        fail(500, "Unable to update settings");
    }
};
exports.updateSettings = updateSettings;
