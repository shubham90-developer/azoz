import { Schema, model } from "mongoose";
import type { IHomeAbout } from "./homeAbout.interface";
import { IMAGE_COUNT, MAX_CHIPS, MAX_PARAGRAPHS } from "./homeAbout.interface";

const localizedSchema = new Schema(
  {
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const mediaSchema = new Schema(
  {
    url: { type: String, default: "" },
    publicId: { type: String, default: "" },
  },
  { _id: false },
);

const imageSchema = new Schema(
  {
    image: { type: mediaSchema, default: () => ({}) },
    alt: { type: localizedSchema, required: true },
  },
  { _id: false },
);

const buttonSchema = new Schema(
  {
    label: { type: localizedSchema, required: true },
    href: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const homeAboutSchema = new Schema(
  {
    singleton: { type: String, unique: true, default: "home-about" },
    badge: { type: localizedSchema, required: true },
    title: { type: localizedSchema, required: true },
    paragraphs: {
      type: [localizedSchema],
      default: [],
      validate: {
        validator: (v: unknown[]) => v.length <= MAX_PARAGRAPHS,
        message: `At most ${MAX_PARAGRAPHS} paragraphs`,
      },
    },
    chips: {
      type: [localizedSchema],
      default: [],
      validate: {
        validator: (v: unknown[]) => v.length <= MAX_CHIPS,
        message: `At most ${MAX_CHIPS} chips`,
      },
    },
    experience: {
      value: { type: localizedSchema, required: true },
      label: { type: localizedSchema, required: true },
    },
    primaryButton: { type: buttonSchema, required: true },
    secondaryButton: { type: buttonSchema, required: true },
    images: {
      type: [imageSchema],
      default: [],
      validate: {
        validator: (v: unknown[]) => v.length === IMAGE_COUNT,
        message: `Exactly ${IMAGE_COUNT} images are required`,
      },
    },
  },
  { timestamps: true },
);

export const HomeAbout = model<IHomeAbout>("HomeAbout", homeAboutSchema);
