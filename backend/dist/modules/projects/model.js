"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProjectsSection = exports.Project = void 0;
const mongoose_1 = require("mongoose");
const defaults_1 = require("./defaults");
/* ---------- reusable pieces ---------- */
const localizedString = {
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
};
// Required text that starts with a default value (labels, banner text)
const localizedWithDefault = (value) => ({
    en: { type: String, trim: true, default: value.en },
    ar: { type: String, trim: true, default: value.ar },
});
const localizedStringSchema = new mongoose_1.Schema(localizedString, { _id: false });
const mediaSchema = new mongoose_1.Schema({
    url: { type: String, required: true },
    publicId: { type: String, default: "" },
}, { _id: false });
const localizedMedia = {
    en: { type: [mediaSchema], default: [] },
    ar: { type: [mediaSchema], default: [] },
};
/* ---------- project sub-schemas ---------- */
const specSchema = new mongoose_1.Schema({
    label: localizedString,
    value: localizedString,
}, { _id: false });
// Tabs keep their _id so the admin can update one tab's gallery without re-uploading
const tabSchema = new mongoose_1.Schema({
    label: localizedString,
    overview: { type: [localizedStringSchema], default: [] },
    features: { type: [localizedStringSchema], default: [] },
    specs: { type: [specSchema], default: [] },
    applications: { type: [localizedStringSchema], default: [] },
    images: localizedMedia,
});
const L = defaults_1.DEFAULT_PROJECT_LABELS;
const labelsSchema = new mongoose_1.Schema({
    eyebrow: localizedWithDefault(L.eyebrow),
    overview: localizedWithDefault(L.overview),
    features: localizedWithDefault(L.features),
    specs: localizedWithDefault(L.specs),
    applications: localizedWithDefault(L.applications),
    otherProjects: localizedWithDefault(L.otherProjects),
}, { _id: false });
const C = defaults_1.DEFAULT_PROJECT_CTA;
const ctaSchema = new mongoose_1.Schema({
    badge: localizedWithDefault(C.badge),
    heading: localizedWithDefault(C.heading),
    text: localizedWithDefault(C.text),
    buttonLabel: localizedWithDefault(C.buttonLabel),
    buttonHref: { type: String, trim: true, default: C.buttonHref },
}, { _id: false });
const seoSchema = new mongoose_1.Schema({
    metaTitle: {
        en: { type: String, default: "" },
        ar: { type: String, default: "" },
    },
    metaDescription: {
        en: { type: String, default: "" },
        ar: { type: String, default: "" },
    },
}, { _id: false });
/* ---------- project ---------- */
const projectSchema = new mongoose_1.Schema({
    slug: { type: String, required: true, trim: true, lowercase: true },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    showOnHome: { type: Boolean, default: false },
    title: localizedString,
    tabs: { type: [tabSchema], default: [] },
    // default: () => ({}) makes Mongoose fill in every nested default
    labels: { type: labelsSchema, default: () => ({}) },
    cta: { type: ctaSchema, default: () => ({}) },
    seo: { type: seoSchema, default: () => ({}) },
    // media
    cardImage: localizedMedia,
    ctaImage: localizedMedia,
    seoImage: localizedMedia,
}, { timestamps: true });
projectSchema.index({ slug: 1 }, { unique: true });
projectSchema.index({ isActive: 1, order: 1 });
projectSchema.index({ isActive: 1, showOnHome: 1, order: 1 });
exports.Project = (0, mongoose_1.model)("Project", projectSchema);
/* ---------- section text (one document) ---------- */
const sectionSchema = new mongoose_1.Schema({
    singleton: { type: String, required: true, unique: true },
    label: localizedString,
    heading: localizedString,
    description: localizedString,
    sideText: localizedString,
    cardLabel: localizedString,
    viewMoreLabel: localizedString,
    viewMoreHref: { type: String, trim: true, default: "/projects" },
}, { timestamps: true });
exports.ProjectsSection = (0, mongoose_1.model)("ProjectsSection", sectionSchema);
