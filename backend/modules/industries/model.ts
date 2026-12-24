import { Schema, model } from "mongoose";
import type { IIndustry, ILocalizedString, IMedia } from "./interface";

const localizedSchema = new Schema<ILocalizedString>(
  { en: { type: String, default: "", trim: true }, ar: { type: String, default: "", trim: true } },
  { _id: false },
);
const mediaSchema = new Schema<IMedia>(
  { url: { type: String, default: "" }, publicId: { type: String, default: "" } },
  { _id: false },
);

const schema = new Schema<IIndustry>(
  {
    slug: { type: String, required: true, trim: true, lowercase: true, unique: true },
    title: { type: localizedSchema, required: true },
    summary: { type: localizedSchema, required: true },
    description: { type: localizedSchema, default: () => ({ en: "", ar: "" }) },
    needs: { type: [localizedSchema], default: [] },
    serviceIds: { type: [String], default: [] },
    order: { type: Number, required: true, min: 0, max: 100000, default: 0 },
    isActive: { type: Boolean, default: false },
    image: { type: mediaSchema, default: () => ({ url: "", publicId: "" }) },
  },
  { timestamps: true, optimisticConcurrency: true },
);
schema.index({ isActive: 1, order: 1, createdAt: 1 });
export const Industry = model<IIndustry>("Industry", schema);
