import { Schema, model } from "mongoose";
import type { ITestimonial, ILocalizedString } from "./interface";

const localizedSchema = new Schema<ILocalizedString>(
  { en: { type: String, default: "", trim: true }, ar: { type: String, default: "", trim: true } },
  { _id: false },
);

const schema = new Schema<ITestimonial>(
  {
    slug: { type: String, required: true, trim: true, lowercase: true, unique: true },
    clientName: { type: localizedSchema, required: true },
    company: { type: localizedSchema, default: () => ({ en: "", ar: "" }) },
    role: { type: localizedSchema, default: () => ({ en: "", ar: "" }) },
    city: { type: localizedSchema, default: () => ({ en: "", ar: "" }) },
    quote: { type: localizedSchema, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    order: { type: Number, required: true, min: 0, max: 100000, default: 0 },
    isActive: { type: Boolean, default: false },
  },
  { timestamps: true, optimisticConcurrency: true },
);
schema.index({ isActive: 1, order: 1, createdAt: 1 });
export const Testimonial = model<ITestimonial>("Testimonial", schema);
