import { Schema, model } from "mongoose";
import { COUNTER_ICONS, ICounter } from "./interface";

const localizedString = {
  en: { type: String, required: true, trim: true },
  ar: { type: String, required: true, trim: true },
};

const mediaSchema = new Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: "" },
  },
  { _id: false },
);

const statSchema = new Schema(
  {
    icon: { type: String, enum: COUNTER_ICONS, required: true },
    value: { type: Number, required: true, min: 0 },
    suffix: { type: String, default: "", trim: true },
    label: localizedString,
  },
  { _id: false },
);

const counterSchema = new Schema<ICounter>(
  {
    label: localizedString,
    title: localizedString,
    image: {
      en: { type: [mediaSchema], default: [] },
      ar: { type: [mediaSchema], default: [] },
    },
    stats: { type: [statSchema], default: [] },
  },
  { timestamps: true },
);

export const Counter = model<ICounter>("Counter", counterSchema);
