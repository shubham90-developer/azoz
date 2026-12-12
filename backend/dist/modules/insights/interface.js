"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HttpError = exports.LOCALIZABLE_TYPES = exports.SEARCHABLE_TYPES = exports.FILTERABLE_TYPES = exports.RESERVED_KEYS = exports.FIELD_KEY_PATTERN = exports.MAX_PAGE_SIZE = exports.DEFAULT_PAGE_SIZE = exports.MAX_OPTIONS = exports.MAX_FIELDS = exports.RECORD_STATUSES = exports.FIELD_TYPES = exports.LANG_SUFFIX = exports.LANGS = void 0;
exports.LANGS = ["en", "ar"];
// Upload field names are <fieldKey><suffix>, e.g. coverImageEn / coverImageAr
exports.LANG_SUFFIX = { en: "En", ar: "Ar" };
/* ---------- constants ---------- */
exports.FIELD_TYPES = [
    "text", // one line of text (can be localized)
    "textarea", // several lines of text (can be localized)
    "number",
    "boolean",
    "date",
    "url", // http / https only
    "email",
    "select", // one value from `options`
    "multiselect", // any number of values from `options`
    "image", // one image per language, sent as <key>En / <key>Ar files
];
exports.RECORD_STATUSES = ["draft", "published"];
exports.MAX_FIELDS = 100;
exports.MAX_OPTIONS = 100;
exports.DEFAULT_PAGE_SIZE = 12;
exports.MAX_PAGE_SIZE = 100;
// A field key becomes a property name in the API and a Mongo path (data.<key>),
// so it is restricted to a safe camelCase identifier.
exports.FIELD_KEY_PATTERN = /^[a-z][a-zA-Z0-9]{1,39}$/;
// Names used by the record itself. A field can never take one of these.
exports.RESERVED_KEYS = [
    "_id",
    "id",
    "__v",
    "data",
    "status",
    "publishedAt",
    "order",
    "createdAt",
    "updatedAt",
    "clear",
    "constructor",
    "prototype",
    "__proto__",
];
// Types usable in ?filters=... (equality on one value)
exports.FILTERABLE_TYPES = [
    "text",
    "number",
    "boolean",
    "select",
    "multiselect",
];
// Types searched by ?search=...
exports.SEARCHABLE_TYPES = [
    "text",
    "textarea",
    "url",
    "email",
];
// Types that can hold one value per language
exports.LOCALIZABLE_TYPES = ["text", "textarea"];
/* ------------------------------------------------------------------ */
/*  Errors                                                             */
/* ------------------------------------------------------------------ */
// Thrown inside controllers. sendError turns it into the JSON response.
class HttpError extends Error {
    status;
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}
exports.HttpError = HttpError;
