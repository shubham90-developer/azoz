import { Schema, model } from "mongoose";
import type { IWhyChooseUs, ILocalizedString, IMedia } from "./interface";

const localizedSchema = new Schema<ILocalizedString>(
  { en: { type: String, default: "", trim: true }, ar: { type: String, default: "", trim: true } },
  { _id: false },
);
const mediaSchema = new Schema<IMedia>(
  { url: { type: String, default: "" }, publicId: { type: String, default: "" } },
  { _id: false },
);

const schema = new Schema<IWhyChooseUs>(
  {
    singleton: { type: String, required: true, default: "why-choose-us", unique: true, immutable: true },
    title: { type: localizedSchema, required: true },
    paragraphs: { type: [localizedSchema], default: [] },
    features: { type: [localizedSchema], default: [] },
    image: { type: mediaSchema, default: () => ({ url: "", publicId: "" }) },
  },
  { timestamps: true, optimisticConcurrency: true },
);
export const WhyChooseUs = model<IWhyChooseUs>("WhyChooseUs", schema);
