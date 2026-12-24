import { Schema, model } from "mongoose";
import type { IAppointmentBanner, ILocalizedString, IMedia } from "./interface";

const localizedSchema = new Schema<ILocalizedString>(
  { en: { type: String, default: "", trim: true }, ar: { type: String, default: "", trim: true } },
  { _id: false },
);
const mediaSchema = new Schema<IMedia>(
  { url: { type: String, default: "" }, publicId: { type: String, default: "" } },
  { _id: false },
);

const schema = new Schema<IAppointmentBanner>(
  {
    singleton: { type: String, required: true, default: "appointment-banner", unique: true, immutable: true },
    title: { type: localizedSchema, required: true },
    description: { type: localizedSchema, required: true },
    image: { type: mediaSchema, default: () => ({ url: "", publicId: "" }) },
  },
  { timestamps: true, optimisticConcurrency: true },
);
export const AppointmentBanner = model<IAppointmentBanner>("AppointmentBanner", schema);
