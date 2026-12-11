import { Schema, model } from "mongoose";
import { IHomeFaq } from "./interface";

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

const localizedMedia = {
  en: { type: [mediaSchema], default: [] },
  ar: { type: [mediaSchema], default: [] },
};

const questionSchema = new Schema(
  {
    question: localizedString,
    answer: localizedString,
    isActive: { type: Boolean, default: true },
  },
  { _id: true },
);

const categorySchema = new Schema(
  {
    name: localizedString,
    isActive: { type: Boolean, default: true },
    questions: { type: [questionSchema], default: [] },
  },
  { _id: true },
);

const homeFaqSchema = new Schema<IHomeFaq>(
  {
    label: localizedString,
    title: localizedString,
    description: localizedString,
    tabsLabel: localizedString,

    video: {
      youtubeId: localizedString,
      poster: localizedMedia,
      introLabel: localizedString,
      caption: localizedString,
      playLabel: localizedString,
    },

    categories: { type: [categorySchema], default: [] },
  },
  { timestamps: true },
);

export const HomeFaq = model<IHomeFaq>("HomeFaq", homeFaqSchema);
