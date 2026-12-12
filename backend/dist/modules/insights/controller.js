"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteRecord = exports.updateRecord = exports.createRecord = exports.getAdminRecordById = exports.getRecordById = exports.getAdminRecords = exports.getRecords = exports.deleteField = exports.updateField = exports.createField = exports.getAdminFields = exports.getFields = void 0;
const model_1 = require("./model");
const interface_1 = require("./interface");
const validation_1 = require("./validation");
const upload_1 = require("../../middlewares/upload");
const FOLDER = "audit-website/dynamic-insights/images";
/* ================================================================== */
/*  Helpers                                                           */
/* ================================================================== */
const zodMessage = (error) => error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ");
// Every error leaves through here, with the same shape as the other modules
const sendError = (res, error) => {
    if (error instanceof interface_1.HttpError) {
        return res
            .status(error.status)
            .json({ status: "error", message: error.message });
    }
    if (error?.code === 11000) {
        return res
            .status(409)
            .json({ status: "error", message: "This item already exists" });
    }
    if (error?.name === "ValidationError" || error?.name === "CastError") {
        return res.status(400).json({ status: "error", message: error.message });
    }
    return res
        .status(500)
        .json({ status: "error", message: error?.message ?? "Server error" });
};
const checkId = (id, what) => {
    if (!/^[a-f\d]{24}$/i.test(id))
        throw new interface_1.HttpError(400, `Invalid ${what}`);
};
// Plain JSON copy of a document (dates become ISO strings)
const plain = (doc) => JSON.parse(JSON.stringify(doc));
const toFieldDto = (doc) => {
    const { __v, ...rest } = plain(doc);
    return rest;
};
// Dynamic values sit at the top level next to the record's own fields,
// the same flat shape the frontend's Insight types use
const toRecordDto = (doc) => {
    const { __v, data, ...meta } = plain(doc);
    return { ...(data ?? {}), ...meta };
};
// Defaults for a new field (the rule check needs every key)
const FIELD_DEFAULTS = {
    required: false,
    localized: false,
    filterable: false,
    options: [],
    min: null,
    max: null,
    pattern: "",
    active: true,
    order: 0,
    group: "",
    helpText: { en: "", ar: "" },
    placeholder: { en: "", ar: "" },
};
// Drops keys whose value is undefined (keys that were not sent)
const definedOnly = (obj) => Object.fromEntries(Object.entries(obj).filter(([, value]) => value !== undefined));
const loadFields = async (activeOnly) => (await model_1.InsightField.find(activeOnly ? { active: true } : {})
    .sort({ order: 1, key: 1 })
    .lean());
// Finds every publicId inside a value (nested lists included)
const collectPublicIds = (value, out = []) => {
    if (Array.isArray(value)) {
        value.forEach((v) => collectPublicIds(v, out));
    }
    else if (value && typeof value === "object") {
        if (typeof value.publicId === "string" && value.publicId)
            out.push(value.publicId);
        Object.values(value).forEach((v) => collectPublicIds(v, out));
    }
    return out;
};
const removeFromCloudinary = (publicIds) => Promise.allSettled(publicIds.map((id) => (0, upload_1.deleteFromCloudinary)(id, "image")));
const hasValues = async (key) => Boolean(await model_1.DynamicInsight.exists({ [`data.${key}`]: { $exists: true } }));
// Multer's upload.any() gives a list. Keeps the first file per field name.
const fileMap = (req) => {
    const map = new Map();
    const files = Array.isArray(req.files) ? req.files : [];
    for (const file of files) {
        if (!map.has(file.fieldname))
            map.set(file.fieldname, file);
    }
    return map;
};
// Rejects files whose name is not <imageField>En or <imageField>Ar
const assertKnownFiles = (req, fields) => {
    const allowed = new Set(fields
        .filter((f) => f.type === "image")
        .flatMap((f) => interface_1.LANGS.map((lang) => (0, validation_1.imageFieldName)(f.key, lang))));
    const files = Array.isArray(req.files) ? req.files : [];
    for (const file of files) {
        if (!allowed.has(file.fieldname)) {
            throw new interface_1.HttpError(400, `${file.fieldname}: not an image field`);
        }
    }
};
// Uploads one image. `uploaded` remembers it so it can be removed if the request fails.
const uploadImage = async (file, uploaded) => {
    if (!file)
        return null;
    if (!file.mimetype.startsWith("image/")) {
        throw new interface_1.HttpError(400, `${file.fieldname}: must be an image`);
    }
    const result = await (0, upload_1.uploadBuffer)(file.buffer, FOLDER, "image");
    uploaded.push(result.publicId);
    return { url: result.url, publicId: result.publicId };
};
// Removes duplicate entries from multiselect lists
const normalizeValue = (value) => Array.isArray(value) ? [...new Set(value)] : value;
// "clear": ["subtitle","coverImage"], a JSON list, or one key in form-data
const parseClear = (raw, fields) => {
    if (raw === undefined || raw === null || raw === "")
        return [];
    let list = raw;
    if (typeof raw === "string") {
        try {
            list = JSON.parse(raw);
        }
        catch {
            list = raw;
        }
    }
    const items = Array.isArray(list) ? list : [list];
    const keys = new Set(fields.map((f) => f.key));
    for (const item of items) {
        if (typeof item !== "string" || !keys.has(item)) {
            throw new interface_1.HttpError(400, `clear: unknown field ${String(item)}`);
        }
    }
    return [...new Set(items)];
};
// Reads the body and validates it against the current fields
const parseBody = (req, fields, mode) => {
    const body = (0, validation_1.normalizeBody)((req.body ?? {}), fields);
    const clear = parseClear(req.body?.clear, fields);
    // Clearing a text, number or list field means sending null.
    // Images are handled with the files, not here.
    for (const key of clear) {
        const field = fields.find((f) => f.key === key);
        if (field && field.type !== "image")
            body[key] = null;
    }
    const parsed = (0, validation_1.buildRecordSchema)(fields, mode).safeParse(body);
    if (!parsed.success)
        throw new interface_1.HttpError(400, zodMessage(parsed.error));
    return { values: parsed.data, clear };
};
// Required fields must hold a value once saved. A required image needs the English one.
const assertRequired = (fields, data) => {
    const missing = fields
        .filter((f) => {
        if (!f.required)
            return false;
        if (f.type === "image") {
            return !data[f.key]?.en?.length;
        }
        return (0, validation_1.isEmptyValue)(data[f.key]);
    })
        .map((f) => `${f.key}: is required`);
    if (missing.length)
        throw new interface_1.HttpError(400, missing.join(", "));
};
/* ================================================================== */
/*  Field definitions                                                 */
/* ================================================================== */
// GET /dynamic-insights/fields  (public: active fields only, used to build forms)
const getFields = async (_req, res) => {
    try {
        const fields = await model_1.InsightField.find({ active: true })
            .sort({ order: 1, key: 1 })
            .lean();
        res.status(200).json({ status: "success", data: fields.map(toFieldDto) });
    }
    catch (error) {
        sendError(res, error);
    }
};
exports.getFields = getFields;
// GET /dynamic-insights/admin/fields  (includes inactive fields)
const getAdminFields = async (_req, res) => {
    try {
        const fields = await model_1.InsightField.find().sort({ order: 1, key: 1 }).lean();
        res.status(200).json({ status: "success", data: fields.map(toFieldDto) });
    }
    catch (error) {
        sendError(res, error);
    }
};
exports.getAdminFields = getAdminFields;
// POST /dynamic-insights/fields  (JSON)
const createField = async (req, res) => {
    try {
        const parsed = validation_1.createFieldSchema.safeParse(req.body ?? {});
        if (!parsed.success)
            throw new interface_1.HttpError(400, zodMessage(parsed.error));
        const input = { ...FIELD_DEFAULTS, ...definedOnly(parsed.data) };
        const ruleError = (0, validation_1.fieldRuleError)(input);
        if (ruleError)
            throw new interface_1.HttpError(400, ruleError);
        if ((await model_1.InsightField.countDocuments()) >= interface_1.MAX_FIELDS) {
            throw new interface_1.HttpError(409, `At most ${interface_1.MAX_FIELDS} fields are allowed`);
        }
        const field = await model_1.InsightField.create(input);
        res.status(201).json({ status: "success", data: toFieldDto(field) });
    }
    catch (error) {
        sendError(res, error);
    }
};
exports.createField = createField;
// PATCH /dynamic-insights/fields/:id  (JSON, send only what changes)
// The key never changes. Type and localization can change only while no insight holds a value for the field.
const updateField = async (req, res) => {
    try {
        const id = String(req.params.id);
        checkId(id, "field id");
        const parsed = validation_1.updateFieldSchema.safeParse(req.body ?? {});
        if (!parsed.success)
            throw new interface_1.HttpError(400, zodMessage(parsed.error));
        const field = await model_1.InsightField.findById(id);
        if (!field)
            throw new interface_1.HttpError(404, "Field not found");
        const patch = definedOnly(parsed.data);
        // switching away from select / multiselect drops the options
        if (patch.type !== undefined &&
            patch.type !== "select" &&
            patch.type !== "multiselect" &&
            patch.options === undefined) {
            patch.options = [];
        }
        const draft = { ...field.toObject(), ...patch };
        const ruleError = (0, validation_1.fieldRuleError)(draft);
        if (ruleError)
            throw new interface_1.HttpError(400, ruleError);
        const structural = (patch.type !== undefined && patch.type !== field.type) ||
            (patch.localized !== undefined && patch.localized !== field.localized);
        if (structural && (await hasValues(field.key))) {
            throw new interface_1.HttpError(409, `"${field.key}" already has values, so its type and localization cannot change. Create a new field instead.`);
        }
        field.set(patch);
        await field.save();
        res.status(200).json({ status: "success", data: toFieldDto(field) });
    }
    catch (error) {
        sendError(res, error);
    }
};
exports.updateField = updateField;
// DELETE /dynamic-insights/fields/:id
// 409 while insights still hold a value for the field.
// ?purge=true removes the field and its values (images are deleted from Cloudinary).
// To hide a field and keep its data, PATCH it with { "active": false } instead.
const deleteField = async (req, res) => {
    try {
        const id = String(req.params.id);
        checkId(id, "field id");
        const field = await model_1.InsightField.findById(id).lean();
        if (!field)
            throw new interface_1.HttpError(404, "Field not found");
        const path = `data.${field.key}`;
        const count = await model_1.DynamicInsight.countDocuments({
            [path]: { $exists: true },
        });
        if (count > 0 && req.query.purge !== "true") {
            throw new interface_1.HttpError(409, `${count} insight(s) have a value for "${field.key}". Add ?purge=true to remove the field and its values, or set active to false instead.`);
        }
        let publicIds = [];
        if (count > 0) {
            if (field.type === "image") {
                const rows = await model_1.DynamicInsight.find({ [path]: { $exists: true } })
                    .select("data")
                    .lean();
                publicIds = rows.flatMap((row) => collectPublicIds(row.data?.[field.key]));
            }
            await model_1.DynamicInsight.updateMany({ [path]: { $exists: true } }, { $unset: { [path]: "" } });
        }
        await model_1.InsightField.deleteOne({ _id: id });
        await removeFromCloudinary(publicIds);
        res.status(200).json({
            status: "success",
            message: "Field deleted",
            valuesRemoved: count,
        });
    }
    catch (error) {
        sendError(res, error);
    }
};
exports.deleteField = deleteField;
/* ================================================================== */
/*  Insights (records)                                                */
/* ================================================================== */
// GET /dynamic-insights?page&limit&search&sortBy&sortOrder&filters  (published only)
const getRecords = async (req, res) => {
    try {
        const fields = await loadFields(true);
        const q = (0, validation_1.buildListQuery)(req.query, fields, true);
        const [total, items] = await Promise.all([
            model_1.DynamicInsight.countDocuments(q.filter),
            model_1.DynamicInsight.find(q.filter)
                .sort(q.sort)
                .skip(q.skip)
                .limit(q.limit)
                .lean(),
        ]);
        res.status(200).json({
            status: "success",
            data: {
                items: items.map(toRecordDto),
                page: q.page,
                limit: q.limit,
                total,
                totalPages: Math.max(1, Math.ceil(total / q.limit)),
            },
        });
    }
    catch (error) {
        sendError(res, error);
    }
};
exports.getRecords = getRecords;
// GET /dynamic-insights/admin/list?status&page&limit&search&sortBy&sortOrder&filters  (drafts included)
const getAdminRecords = async (req, res) => {
    try {
        const fields = await loadFields(true);
        const q = (0, validation_1.buildListQuery)(req.query, fields, false);
        const [total, items] = await Promise.all([
            model_1.DynamicInsight.countDocuments(q.filter),
            model_1.DynamicInsight.find(q.filter)
                .sort(q.sort)
                .skip(q.skip)
                .limit(q.limit)
                .lean(),
        ]);
        res.status(200).json({
            status: "success",
            data: {
                items: items.map(toRecordDto),
                page: q.page,
                limit: q.limit,
                total,
                totalPages: Math.max(1, Math.ceil(total / q.limit)),
            },
        });
    }
    catch (error) {
        sendError(res, error);
    }
};
exports.getAdminRecords = getAdminRecords;
// GET /dynamic-insights/:id  (published and not scheduled)
const getRecordById = async (req, res) => {
    try {
        const id = String(req.params.id);
        checkId(id, "record id");
        const record = await model_1.DynamicInsight.findOne({
            _id: id,
            ...(0, validation_1.publicFilter)(),
        }).lean();
        if (!record)
            throw new interface_1.HttpError(404, "Record not found");
        res.status(200).json({ status: "success", data: toRecordDto(record) });
    }
    catch (error) {
        sendError(res, error);
    }
};
exports.getRecordById = getRecordById;
// GET /dynamic-insights/admin/:id  (any status)
const getAdminRecordById = async (req, res) => {
    try {
        const id = String(req.params.id);
        checkId(id, "record id");
        const record = await model_1.DynamicInsight.findById(id).lean();
        if (!record)
            throw new interface_1.HttpError(404, "Record not found");
        res.status(200).json({ status: "success", data: toRecordDto(record) });
    }
    catch (error) {
        sendError(res, error);
    }
};
exports.getAdminRecordById = getAdminRecordById;
// POST /dynamic-insights  (JSON, or multipart/form-data when there are images)
// Top level: status, publishedAt, order, then one key per field.
// Images: files named <key>En and <key>Ar (same naming as the insights module).
const createRecord = async (req, res) => {
    const uploaded = [];
    try {
        const fields = await loadFields(true);
        assertKnownFiles(req, fields);
        const { values } = parseBody(req, fields, "create");
        const { status, publishedAt, order, ...dynamicValues } = values;
        const files = fileMap(req);
        const data = {};
        for (const field of fields) {
            if (field.type === "image") {
                const media = { en: [], ar: [] };
                for (const lang of interface_1.LANGS) {
                    const added = await uploadImage(files.get((0, validation_1.imageFieldName)(field.key, lang)), uploaded);
                    if (added)
                        media[lang] = [added];
                }
                if (media.en.length || media.ar.length)
                    data[field.key] = media;
                continue;
            }
            const value = dynamicValues[field.key];
            if (!(0, validation_1.isEmptyValue)(value))
                data[field.key] = normalizeValue(value);
        }
        assertRequired(fields, data);
        const record = await model_1.DynamicInsight.create({
            data,
            status,
            publishedAt,
            order,
        });
        res.status(201).json({ status: "success", data: toRecordDto(record) });
    }
    catch (error) {
        await removeFromCloudinary(uploaded); // don't leave orphaned images behind
        sendError(res, error);
    }
};
exports.createRecord = createRecord;
// PATCH /dynamic-insights/:id  (JSON or multipart; send only what changes)
// - a sent value replaces the saved one; null or "" clears an optional field
// - a new file for an image language replaces that image (the other language is kept)
// - "clear": ["fieldKey", ...] removes values and images (images in both languages)
const updateRecord = async (req, res) => {
    const uploaded = [];
    const replaced = [];
    try {
        const id = String(req.params.id);
        checkId(id, "record id");
        const record = await model_1.DynamicInsight.findById(id);
        if (!record)
            throw new interface_1.HttpError(404, "Record not found");
        const fields = await loadFields(true);
        assertKnownFiles(req, fields);
        const { values, clear } = parseBody(req, fields, "update");
        const { status, publishedAt, order, ...dynamicValues } = values;
        const files = fileMap(req);
        const data = { ...(record.data ?? {}) };
        for (const field of fields) {
            if (field.type === "image") {
                const current = data[field.key];
                const next = {
                    en: [...(current?.en ?? [])],
                    ar: [...(current?.ar ?? [])],
                };
                let touched = false;
                for (const lang of interface_1.LANGS) {
                    const file = files.get((0, validation_1.imageFieldName)(field.key, lang));
                    if (!file && !clear.includes(field.key))
                        continue;
                    touched = true;
                    replaced.push(...next[lang].map((m) => m.publicId).filter(Boolean));
                    const added = await uploadImage(file, uploaded);
                    next[lang] = added ? [added] : [];
                }
                if (touched) {
                    if (next.en.length || next.ar.length)
                        data[field.key] = next;
                    else
                        delete data[field.key];
                }
                continue;
            }
            const value = dynamicValues[field.key];
            if (value === undefined)
                continue;
            if ((0, validation_1.isEmptyValue)(value))
                delete data[field.key];
            else
                data[field.key] = normalizeValue(value);
        }
        assertRequired(fields, data);
        if (status !== undefined)
            record.status = status;
        if (publishedAt !== undefined)
            record.publishedAt = publishedAt;
        if (order !== undefined)
            record.order = order;
        record.data = data;
        record.markModified("data");
        await record.save();
        await removeFromCloudinary(replaced);
        res.status(200).json({ status: "success", data: toRecordDto(record) });
    }
    catch (error) {
        await removeFromCloudinary(uploaded);
        sendError(res, error);
    }
};
exports.updateRecord = updateRecord;
// DELETE /dynamic-insights/:id  (also removes its images)
const deleteRecord = async (req, res) => {
    try {
        const id = String(req.params.id);
        checkId(id, "record id");
        const record = await model_1.DynamicInsight.findByIdAndDelete(id).lean();
        if (!record)
            throw new interface_1.HttpError(404, "Record not found");
        await removeFromCloudinary(collectPublicIds(record.data));
        res.status(200).json({ status: "success", message: "Record deleted" });
    }
    catch (error) {
        sendError(res, error);
    }
};
exports.deleteRecord = deleteRecord;
