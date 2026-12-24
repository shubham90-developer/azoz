import { Schema, model } from "mongoose";
import type { IGlobalFootprint, ILocalizedString, IMedia } from "./interface";

const localizedSchema = new Schema<ILocalizedString>(
  { en: { type: String, default: "", trim: true }, ar: { type: String, default: "", trim: true } },
  { _id: false },
);
const mediaSchema = new Schema<IMedia>(
  { url: { type: String, default: "" }, publicId: { type: String, default: "" } },
  { _id: false },
);

const schema = new Schema<IGlobalFootprint>(
  {
    slug: { type: String, required: true, trim: true, lowercase: true, unique: true },
    country: { type: localizedSchema, required: true },
    city: { type: localizedSchema, required: true },
    officeType: { type: localizedSchema, required: true },
    officeName: { type: localizedSchema, required: true },
    address: { type: localizedSchema, required: true },
    description: { type: localizedSchema, required: true },
    latitude: { type: Number, required: true, min: -90, max: 90 },
    longitude: { type: Number, required: true, min: -180, max: 180 },
    order: { type: Number, required: true, min: 0, max: 100000, default: 0 },
    isActive: { type: Boolean, default: false },
    image: { type: mediaSchema, default: () => ({ url: "", publicId: "" }) },
  },
  { timestamps: true, optimisticConcurrency: true },
);
schema.index({ isActive: 1, order: 1, createdAt: 1 });
export const GlobalFootprint = model<IGlobalFootprint>("GlobalFootprint", schema);
