import { Schema, model } from "mongoose";
import type { IPrivacyPolicy, ILocalizedString, IPolicySection } from "./interface";

const localizedSchema = new Schema<ILocalizedString>(
  { en: { type: String, default: "", trim: true }, ar: { type: String, default: "", trim: true } },
  { _id: false },
);
const sectionSchema = new Schema<IPolicySection>(
  { id: { type: String, required: true }, title: { type: localizedSchema, required: true }, text: { type: localizedSchema, required: true } },
  { _id: false },
);

const schema = new Schema<IPrivacyPolicy>(
  {
    singleton: { type: String, required: true, default: "privacy-policy", unique: true, immutable: true },
    description: { type: localizedSchema, default: () => ({ en: "", ar: "" }) },
    lastUpdated: { type: String, default: "" },
    sections: { type: [sectionSchema], default: [] },
  },
  { timestamps: true, optimisticConcurrency: true },
);
export const PrivacyPolicy = model<IPrivacyPolicy>("PrivacyPolicy", schema);
