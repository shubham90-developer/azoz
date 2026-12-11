import { Schema, model } from "mongoose";
import type { ILocalizedString, IProject, IProjectsSection } from "./interface";
import { DEFAULT_PROJECT_CTA, DEFAULT_PROJECT_LABELS } from "./defaults";

/* ---------- reusable pieces ---------- */

const localizedString = {
  en: { type: String, required: true, trim: true },
  ar: { type: String, required: true, trim: true },
};

// Required text that starts with a default value (labels, banner text)
const localizedWithDefault = (value: ILocalizedString) => ({
  en: { type: String, trim: true, default: value.en },
  ar: { type: String, trim: true, default: value.ar },
});

const localizedStringSchema = new Schema(localizedString, { _id: false });

const mediaSchema = new Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: "" },
  },
  { _id: false },
);

const localizedMedia = {
  en: { type: [mediaSchema], default: [] },
  ar: { type: [mediaSchema], default: [] },
};

/* ---------- project sub-schemas ---------- */

const specSchema = new Schema(
  {
    label: localizedString,
    value: localizedString,
  },
  { _id: false },
);

// Tabs keep their _id so the admin can update one tab's gallery without re-uploading
const tabSchema = new Schema({
  label: localizedString,
  overview: { type: [localizedStringSchema], default: [] },
  features: { type: [localizedStringSchema], default: [] },
  specs: { type: [specSchema], default: [] },
  applications: { type: [localizedStringSchema], default: [] },
  images: localizedMedia,
});

const L = DEFAULT_PROJECT_LABELS;
const labelsSchema = new Schema(
  {
    eyebrow: localizedWithDefault(L.eyebrow),
    overview: localizedWithDefault(L.overview),
    features: localizedWithDefault(L.features),
    specs: localizedWithDefault(L.specs),
    applications: localizedWithDefault(L.applications),
    otherProjects: localizedWithDefault(L.otherProjects),
  },
  { _id: false },
);

const C = DEFAULT_PROJECT_CTA;
const ctaSchema = new Schema(
  {
    badge: localizedWithDefault(C.badge),
    heading: localizedWithDefault(C.heading),
    text: localizedWithDefault(C.text),
    buttonLabel: localizedWithDefault(C.buttonLabel),
    buttonHref: { type: String, trim: true, default: C.buttonHref },
  },
  { _id: false },
);

const seoSchema = new Schema(
  {
    metaTitle: {
      en: { type: String, default: "" },
      ar: { type: String, default: "" },
    },
    metaDescription: {
      en: { type: String, default: "" },
      ar: { type: String, default: "" },
    },
  },
  { _id: false },
);

/* ---------- project ---------- */

const projectSchema = new Schema<IProject>(
  {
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
  },
  { timestamps: true },
);

projectSchema.index({ slug: 1 }, { unique: true });
projectSchema.index({ isActive: 1, order: 1 });
projectSchema.index({ isActive: 1, showOnHome: 1, order: 1 });

export const Project = model<IProject>("Project", projectSchema);

/* ---------- section text (one document) ---------- */

const sectionSchema = new Schema<IProjectsSection>(
  {
    singleton: { type: String, required: true, unique: true },
    label: localizedString,
    heading: localizedString,
    description: localizedString,
    sideText: localizedString,
    cardLabel: localizedString,
    viewMoreLabel: localizedString,
    viewMoreHref: { type: String, trim: true, default: "/projects" },
  },
  { timestamps: true },
);

export const ProjectsSection = model<IProjectsSection>(
  "ProjectsSection",
  sectionSchema,
);
