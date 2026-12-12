import { Document } from "mongoose";

/* ------------------------------------------------------------------ */
/*  Shared building blocks (same shapes the frontend already uses)     */
/* ------------------------------------------------------------------ */

export type Lang = "en" | "ar";
export const LANGS = ["en", "ar"] as const;

// Upload field names are <fieldKey><suffix>, e.g. coverImageEn / coverImageAr
export const LANG_SUFFIX = { en: "En", ar: "Ar" } as const;

export interface ILocalizedString {
  en: string;
  ar: string;
}

export interface IMedia {
  url: string;
  publicId: string;
}

// Same shape as the insights module and the frontend's image() helper
export interface ILocalizedMedia {
  en: IMedia[];
  ar: IMedia[];
}

/* ---------- constants ---------- */

export const FIELD_TYPES = [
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
] as const;
export type FieldType = (typeof FIELD_TYPES)[number];

export const RECORD_STATUSES = ["draft", "published"] as const;
export type RecordStatus = (typeof RECORD_STATUSES)[number];

export const MAX_FIELDS = 100;
export const MAX_OPTIONS = 100;
export const DEFAULT_PAGE_SIZE = 12;
export const MAX_PAGE_SIZE = 100;

// A field key becomes a property name in the API and a Mongo path (data.<key>),
// so it is restricted to a safe camelCase identifier.
export const FIELD_KEY_PATTERN = /^[a-z][a-zA-Z0-9]{1,39}$/;

// Names used by the record itself. A field can never take one of these.
export const RESERVED_KEYS = [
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
export const FILTERABLE_TYPES: readonly FieldType[] = [
  "text",
  "number",
  "boolean",
  "select",
  "multiselect",
];

// Types searched by ?search=...
export const SEARCHABLE_TYPES: readonly FieldType[] = [
  "text",
  "textarea",
  "url",
  "email",
];

// Types that can hold one value per language
export const LOCALIZABLE_TYPES: readonly FieldType[] = ["text", "textarea"];

/* ------------------------------------------------------------------ */
/*  Field definition                                                   */
/* ------------------------------------------------------------------ */

export interface IFieldOption {
  value: string;
  label: ILocalizedString;
}

export interface IInsightField extends Document {
  key: string; // stored value lives at data.<key>, cannot be changed later
  label: ILocalizedString;
  helpText: ILocalizedString;
  placeholder: ILocalizedString;
  group: string; // admin form section, e.g. "Basics", "Metrics"
  type: FieldType;
  required: boolean;
  localized: boolean;
  filterable: boolean;
  options: IFieldOption[]; // select / multiselect only
  // Meaning depends on the type:
  //   number                      -> smallest / largest value
  //   text, textarea, url, email  -> smallest / largest length (characters)
  //   multiselect                 -> fewest / most selected options
  min: number | null;
  max: number | null;
  pattern: string; // text only: regular expression the value must match
  active: boolean; // inactive fields are hidden from the public API and forms
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

// The part of a field definition the validation rules need.
// Plain objects (lean results) and Mongoose documents both fit.
export interface FieldShape {
  key: string;
  type: FieldType;
  required: boolean;
  localized: boolean;
  filterable: boolean;
  options: { value: string; label?: ILocalizedString }[];
  min: number | null;
  max: number | null;
  pattern: string;
}

/* ------------------------------------------------------------------ */
/*  Record (one dynamic insight)                                       */
/* ------------------------------------------------------------------ */

export interface IDynamicInsight extends Document {
  // Values keyed by field key:
  //   text / textarea (localized) -> { en, ar }
  //   image                       -> { en: [{url, publicId}], ar: [...] }
  //   everything else             -> the plain value
  data: Record<string, unknown>;
  status: RecordStatus;
  publishedAt: Date; // a future date = scheduled
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

/* ------------------------------------------------------------------ */
/*  Errors                                                             */
/* ------------------------------------------------------------------ */

// Thrown inside controllers. sendError turns it into the JSON response.
export class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
