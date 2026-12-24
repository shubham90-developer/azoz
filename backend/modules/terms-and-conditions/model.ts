import { Schema, model } from "mongoose";
import type { ITermsAndConditions, ILocalizedString, IPolicySection } from "./interface";

const localizedSchema = new Schema<ILocalizedString>(
  { en: { type: String, default: "", trim: true }, ar: { type: String, default: "", trim: true } },
  { _id: false },
);
const sectionSchema = new Schema<IPolicySection>(
  { id: { type: String, required: true }, title: { type: localizedSchema, required: true }, text: { type: localizedSchema, required: true } },
  { _id: false },
);

const schema = new Schema<ITermsAndConditions>(
  {
    singleton: { type: String, required: true, default: "terms-and-conditions", unique: true, immutable: true },
    description: { type: localizedSchema, default: () => ({ en: "", ar: "" }) },
    lastUpdated: { type: String, default: "" },
    sections: { type: [sectionSchema], default: [] },
  },
  { timestamps: true, optimisticConcurrency: true },
);
export const TermsAndConditions = model<ITermsAndConditions>("TermsAndConditions", schema);
