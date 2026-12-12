"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.imageFieldName = exports.buildListQuery = exports.publicFilter = exports.listQuerySchema = exports.normalizeBody = exports.isEmptyValue = exports.buildRecordSchema = exports.fieldRuleError = exports.updateFieldSchema = exports.createFieldSchema = void 0;
const zod_1 = require("zod");
const interface_1 = require("./interface");
/* ================================================================== */
/*  Field definitions (what the admin sends to POST / PATCH /fields)   */
/* ================================================================== */
const requiredLoc = zod_1.z.object({
    en: zod_1.z.string().trim().min(1, "English value is required"),
    ar: zod_1.z.string().trim().min(1, "Arabic value is required"),
});
const loc = zod_1.z.object({
    en: zod_1.z.string().trim().max(500).default(""),
    ar: zod_1.z.string().trim().max(500).default(""),
});
// Multipart bodies send booleans and numbers as text
const booleanField = zod_1.z.preprocess((v) => (v === "true" ? true : v === "false" ? false : v), zod_1.z.boolean());
const optionalNumber = zod_1.z.preprocess((v) => (v === "" || v === null ? undefined : v), zod_1.z.coerce.number().optional());
const optionSchema = zod_1.z.object({
    value: zod_1.z
        .string()
        .trim()
        .min(1)
        .max(60)
        .regex(/^[A-Za-z0-9_-]+$/, "option value may only use letters, digits, - and _"),
    label: requiredLoc,
});
exports.createFieldSchema = zod_1.z.object({
    key: zod_1.z
        .string()
        .trim()
        .regex(interface_1.FIELD_KEY_PATTERN, "key must be camelCase, 2-40 characters, starting with a letter")
        .refine((k) => !interface_1.RESERVED_KEYS.includes(k), "key is reserved"),
    label: requiredLoc,
    helpText: loc.optional(),
    placeholder: loc.optional(),
    group: zod_1.z.string().trim().max(60).optional(),
    type: zod_1.z.enum(interface_1.FIELD_TYPES),
    required: booleanField.optional(),
    localized: booleanField.optional(),
    filterable: booleanField.optional(),
    options: zod_1.z.array(optionSchema).max(interface_1.MAX_OPTIONS).optional(),
    min: optionalNumber,
    max: optionalNumber,
    pattern: zod_1.z.string().max(200).optional(),
    active: booleanField.optional(),
    order: zod_1.z.preprocess((v) => (v === "" || v === null ? undefined : v), zod_1.z.coerce.number().int().min(0).optional()),
});
// The key is fixed once created: values are stored under data.<key>
exports.updateFieldSchema = exports.createFieldSchema
    .omit({ key: true })
    .partial();
// Cross-field rules, checked on create and on update (after merging the patch).
// Returns an error message, or null when the definition is valid.
const fieldRuleError = (f) => {
    const hasOptions = f.type === "select" || f.type === "multiselect";
    const options = f.options ?? [];
    if (hasOptions && options.length === 0) {
        return "select and multiselect fields need at least one option";
    }
    if (!hasOptions && options.length > 0) {
        return "only select and multiselect fields can have options";
    }
    const values = options.map((o) => o.value);
    if (new Set(values).size !== values.length) {
        return "option values must be unique";
    }
    if (f.localized && !interface_1.LOCALIZABLE_TYPES.includes(f.type)) {
        return "only text and textarea fields can be localized (images are always per language)";
    }
    if (f.filterable && (!interface_1.FILTERABLE_TYPES.includes(f.type) || f.localized)) {
        return `only ${interface_1.FILTERABLE_TYPES.join(", ")} fields that are not localized can be filterable`;
    }
    if (f.pattern && f.type !== "text") {
        return "pattern only applies to text fields";
    }
    if (f.pattern) {
        try {
            new RegExp(f.pattern);
        }
        catch {
            return "pattern is not a valid regular expression";
        }
    }
    const hasRange = f.min != null || f.max != null;
    const rangeTypes = [
        "number",
        "text",
        "textarea",
        "url",
        "email",
        "multiselect",
    ];
    if (hasRange && !rangeTypes.includes(f.type)) {
        return "min and max only apply to number, text, textarea, url, email and multiselect fields";
    }
    if (f.type !== "number" && ((f.min ?? 0) < 0 || (f.max ?? 0) < 0)) {
        return "length and count limits cannot be negative";
    }
    if (f.min != null && f.max != null && f.min > f.max) {
        return "min cannot be greater than max";
    }
    return null;
};
exports.fieldRuleError = fieldRuleError;
/* ================================================================== */
/*  Record values: a Zod schema built from the current field list      */
/* ================================================================== */
const urlOk = (v) => {
    try {
        const url = new URL(v);
        return url.protocol === "http:" || url.protocol === "https:";
    }
    catch {
        return false;
    }
};
const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
// Text rules. "" is allowed unless the field is required. min and pattern
// only apply to a value that is not empty.
const stringRule = (f, defaultMax) => {
    const max = f.max ?? defaultMax;
    let s = zod_1.z.string().trim().max(max, `${f.key}: at most ${max} characters`);
    if (f.required)
        s = s.min(1, `${f.key} is required`);
    if (f.min != null) {
        const min = f.min;
        s = s.refine((v) => v === "" || v.length >= min, `${f.key}: at least ${min} characters`);
    }
    if (f.pattern) {
        const re = new RegExp(f.pattern);
        s = s.refine((v) => v === "" || re.test(v), `${f.key}: wrong format`);
    }
    return s;
};
// Schema for one non-image field value (before null / optional handling)
const valueSchema = (f) => {
    switch (f.type) {
        case "text":
        case "textarea": {
            const s = stringRule(f, f.type === "text" ? 300 : 5000);
            if (!f.localized)
                return s;
            return zod_1.z.strictObject({
                en: f.required ? s : s.default(""),
                ar: f.required ? s : s.default(""),
            });
        }
        case "url":
            return stringRule(f, 2000).refine((v) => v === "" || urlOk(v), `${f.key}: must be a valid http or https URL`);
        case "email":
            return stringRule(f, 320).refine((v) => v === "" || emailOk(v), `${f.key}: must be a valid email`);
        case "number": {
            let n = zod_1.z.number({ error: `${f.key}: must be a number` });
            if (f.min != null)
                n = n.min(f.min, `${f.key}: must be at least ${f.min}`);
            if (f.max != null)
                n = n.max(f.max, `${f.key}: must be at most ${f.max}`);
            // form-data sends "12.5" as text
            return zod_1.z.preprocess((v) => (typeof v === "string" && v.trim() !== "" ? Number(v) : v), n);
        }
        case "boolean":
            return zod_1.z.preprocess((v) => (v === "true" ? true : v === "false" ? false : v), zod_1.z.boolean({ error: `${f.key}: must be true or false` }));
        case "date":
            return zod_1.z.preprocess((v) => typeof v === "string" || typeof v === "number" ? new Date(v) : v, zod_1.z
                .date({ error: `${f.key}: must be a valid date` })
                .refine((d) => !Number.isNaN(d.getTime()), `${f.key}: must be a valid date`));
        case "select": {
            const values = (f.options ?? []).map((o) => o.value);
            return zod_1.z
                .string()
                .trim()
                .refine((v) => values.includes(v), `${f.key}: not one of the allowed options`);
        }
        case "multiselect": {
            const values = (f.options ?? []).map((o) => o.value);
            let list = zod_1.z
                .array(zod_1.z.string().trim())
                .min(f.required ? 1 : 0, `${f.key}: choose at least one option`)
                .refine((items) => items.every((v) => values.includes(v)), `${f.key}: not one of the allowed options`);
            if (f.max != null)
                list = list.max(f.max, `${f.key}: choose at most ${f.max} options`);
            // one value sent as plain text (form-data) becomes a list
            return zod_1.z.preprocess((v) => (typeof v === "string" ? [v] : v), list);
        }
        case "image":
            // Images are never read from the body. This only gives a clear message
            // when someone sends an image as text.
            return zod_1.z.undefined({
                error: `${f.key}: send image files named "${f.key}En" and/or "${f.key}Ar"`,
            });
    }
};
const metaShape = {
    status: zod_1.z.enum(interface_1.RECORD_STATUSES).optional(),
    publishedAt: zod_1.z.preprocess((v) => (v === null ? undefined : v), zod_1.z.coerce.date().optional()),
    order: zod_1.z.preprocess((v) => (v === null ? undefined : v), zod_1.z.coerce.number().int().min(0).optional()),
};
/**
 * Builds the validator for one record write from the active field definitions.
 * - create: required fields must be present
 * - update: only the fields that are sent are checked
 * Unknown keys are rejected (strict), so a typo is never saved silently.
 * null means "clear this field" (optional fields only).
 */
const buildRecordSchema = (fields, mode) => {
    const shape = { ...metaShape };
    for (const f of fields) {
        if (f.type === "image") {
            shape[f.key] = valueSchema(f).optional();
            continue;
        }
        const s = valueSchema(f);
        shape[f.key] = f.required ? s : s.nullish();
    }
    const schema = zod_1.z.strictObject(shape);
    return mode === "update" ? schema.partial() : schema;
};
exports.buildRecordSchema = buildRecordSchema;
/* ================================================================== */
/*  Request body helpers                                              */
/* ================================================================== */
// True when a value holds nothing: null, "", [], a localized pair with both
// languages empty, or an image with no file in either language
const isEmptyValue = (v) => {
    if (v === null || v === undefined)
        return true;
    if (typeof v === "string")
        return v.trim() === "";
    if (Array.isArray(v))
        return v.length === 0;
    if (typeof v === "object" && "en" in v && "ar" in v) {
        const pair = v;
        const blank = (x) => Array.isArray(x) ? x.length === 0 : !String(x ?? "").trim();
        return blank(pair.en) && blank(pair.ar);
    }
    return false;
};
exports.isEmptyValue = isEmptyValue;
// Multipart bodies send every value as text. This converts them back:
// - "" on a field becomes null (clears it); "" on other keys is dropped
// - JSON text becomes an object or list for localized and multiselect fields
// - "clear" is read by the controller, so it is removed here
// - image fields are removed here (they arrive as files)
const normalizeBody = (body, fields) => {
    const byKey = new Map(fields.map((f) => [f.key, f]));
    const out = {};
    for (const [key, raw] of Object.entries(body)) {
        if (key === "clear")
            continue;
        const field = byKey.get(key);
        let value = raw;
        if (typeof value === "string") {
            const trimmed = value.trim();
            if (trimmed === "") {
                if (!field || field.type === "image")
                    continue;
                value = null;
            }
            else if (field &&
                (field.localized || field.type === "multiselect") &&
                /^[[{]/.test(trimmed)) {
                try {
                    value = JSON.parse(trimmed);
                }
                catch {
                    // not JSON: validation reports the problem
                }
            }
        }
        out[key] = value;
    }
    return out;
};
exports.normalizeBody = normalizeBody;
/* ================================================================== */
/*  Listing: query string -> Mongo filter / sort / paging             */
/* ================================================================== */
// GET ?page=1&limit=12&status=published&search=abc&sortBy=rating&sortOrder=desc&filters={"region":"gulf"}
exports.listQuerySchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().min(1).default(1),
    limit: zod_1.z.coerce
        .number()
        .int()
        .min(1)
        .max(interface_1.MAX_PAGE_SIZE)
        .default(interface_1.DEFAULT_PAGE_SIZE),
    status: zod_1.z.enum(interface_1.RECORD_STATUSES).optional(), // admin only
    search: zod_1.z.string().trim().max(100).optional(),
    sortBy: zod_1.z.string().trim().max(60).optional(),
    sortOrder: zod_1.z.enum(["asc", "desc"]).default("desc"),
    filters: zod_1.z.string().optional(), // JSON object: { fieldKey: value }
});
// Only primitives (or lists of them) can reach a Mongo query.
// This blocks injected operators such as {"$ne": ...}.
const filtersSchema = zod_1.z.record(zod_1.z.string(), zod_1.z.union([
    zod_1.z.string(),
    zod_1.z.number(),
    zod_1.z.boolean(),
    zod_1.z.array(zod_1.z.union([zod_1.z.string(), zod_1.z.number()])).max(50),
]));
const BUILT_IN_SORT = ["publishedAt", "order", "createdAt", "updatedAt"];
// Website visitors only see published insights whose date has arrived
// (a future publishedAt = scheduled).
const publicFilter = () => ({
    status: "published",
    publishedAt: { $lte: new Date() },
});
exports.publicFilter = publicFilter;
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Converts one filter value to the type of its field, or throws a 400
const filterValue = (field, value) => {
    switch (field.type) {
        case "boolean": {
            const v = value === "true" ? true : value === "false" ? false : value;
            if (typeof v !== "boolean") {
                throw new interface_1.HttpError(400, `${field.key} filter must be true or false`);
            }
            return v;
        }
        case "number": {
            const n = typeof value === "string" && value.trim() !== ""
                ? Number(value)
                : value;
            if (typeof n !== "number" || Number.isNaN(n)) {
                throw new interface_1.HttpError(400, `${field.key} filter must be a number`);
            }
            return n;
        }
        case "multiselect": {
            const list = Array.isArray(value) ? value.map(String) : [String(value)];
            // one value: records whose list contains it; several: must contain all of them
            return list.length === 1 ? list[0] : { $all: list };
        }
        default: {
            // text, select
            if (typeof value !== "string") {
                throw new interface_1.HttpError(400, `${field.key} filter must be text`);
            }
            return value;
        }
    }
};
/**
 * Turns the request query into a Mongo filter, sort and paging values.
 * `fields` must be the ACTIVE fields. publicOnly = true for the website.
 * Throws HttpError(400) on bad input.
 */
const buildListQuery = (rawQuery, fields, publicOnly) => {
    const parsed = exports.listQuerySchema.safeParse(rawQuery ?? {});
    if (!parsed.success) {
        throw new interface_1.HttpError(400, parsed.error.issues
            .map((i) => `${i.path.join(".")}: ${i.message}`)
            .join(", "));
    }
    const q = parsed.data;
    const filter = publicOnly ? (0, exports.publicFilter)() : {};
    if (!publicOnly && q.status)
        filter.status = q.status;
    // ?filters={"region":"gulf","rating":5,"tags":["ai","cloud"]}
    if (q.filters) {
        let raw;
        try {
            raw = JSON.parse(q.filters);
        }
        catch {
            throw new interface_1.HttpError(400, "filters must be valid JSON");
        }
        const valid = filtersSchema.safeParse(raw);
        if (!valid.success) {
            throw new interface_1.HttpError(400, "filters must be an object of text, number, boolean or list values");
        }
        for (const [key, value] of Object.entries(valid.data)) {
            const field = fields.find((f) => f.key === key);
            if (!field ||
                !field.filterable ||
                !interface_1.FILTERABLE_TYPES.includes(field.type) ||
                field.localized) {
                throw new interface_1.HttpError(400, `${key} is not a filterable field`);
            }
            filter[`data.${key}`] = filterValue(field, value);
        }
    }
    // ?search=text: case-insensitive match in text-like fields (localized ones included)
    if (q.search) {
        const pattern = escapeRegex(q.search);
        const or = [];
        for (const f of fields) {
            if (!interface_1.SEARCHABLE_TYPES.includes(f.type))
                continue;
            const regex = { $regex: pattern, $options: "i" };
            if (f.localized) {
                or.push({ [`data.${f.key}.en`]: regex }, { [`data.${f.key}.ar`]: regex });
            }
            else {
                or.push({ [`data.${f.key}`]: regex });
            }
        }
        if (or.length)
            filter.$or = or;
    }
    // ?sortBy=publishedAt | order | createdAt | updatedAt | <filterable field key>
    let sort;
    if (q.sortBy) {
        const dir = q.sortOrder === "asc" ? 1 : -1;
        let path;
        if (BUILT_IN_SORT.includes(q.sortBy)) {
            path = q.sortBy;
        }
        else {
            const field = fields.find((f) => f.key === q.sortBy);
            if (!field || !field.filterable || field.localized) {
                throw new interface_1.HttpError(400, `${q.sortBy} cannot be used for sorting`);
            }
            path = `data.${field.key}`;
        }
        sort = { [path]: dir, _id: dir };
    }
    else {
        sort = { order: 1, publishedAt: -1, _id: -1 };
    }
    return {
        filter,
        sort,
        page: q.page,
        limit: q.limit,
        skip: (q.page - 1) * q.limit,
    };
};
exports.buildListQuery = buildListQuery;
// Upload field name for one language of an image field, e.g. coverImageEn
const imageFieldName = (key, lang) => `${key}${interface_1.LANG_SUFFIX[lang]}`;
exports.imageFieldName = imageFieldName;
