import { Schema, model } from "mongoose";
import { IBanner } from "./banner.interface";

const localizedString = {
  en: { type: String, required: true, trim: true },
  ar: { type: String, required: true, trim: true },
};

const mediaSchema = new Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
  },
  { _id: false },
);

const localizedMedia = {
  en: { type: [mediaSchema], default: [] },
  ar: { type: [mediaSchema], default: [] },
};

const ctaSchema = new Schema(
  {
    label: localizedString,
    href: localizedString,
  },
  { _id: false },
);

const statSchema = new Schema(
  {
    value: localizedString,
    label: localizedString,
  },
  { _id: false },
);

const bannerSchema = new Schema<IBanner>(
  {
    eyebrow: localizedString,

    titleStart: localizedString,
    titleHighlight: localizedString,
    titleEnd: localizedString,

    description: localizedString,
    cta: { type: ctaSchema, required: true },
    sideNote: localizedString,

    stats: { type: [statSchema], default: [] },

    verticalText: localizedString,

    order: { type: Number, default: 0 },

    bgImages: localizedMedia,
    bgVideos: localizedMedia,
  },
  { timestamps: true },
);

export const Banner = model<IBanner>("Banner", bannerSchema);
