import { Document } from "mongoose";

export interface ILocalizedString {
  en: string;
  ar: string;
}

export interface IMedia {
  url: string; // empty = the frontend uses its bundled image
  publicId: string; // empty for bundled images
}

export interface IHomeAboutImage {
  image: IMedia;
  alt: ILocalizedString;
}

export interface IHomeAboutButton {
  label: ILocalizedString;
  href: string; // same link in both languages
}

// Single document for the "About Us" block on the home page
export interface IHomeAbout extends Document {
  singleton: string;
  badge: ILocalizedString; // small line above the title, e.g. "About Us"
  title: ILocalizedString;
  paragraphs: ILocalizedString[];
  chips: ILocalizedString[]; // small tags under the paragraphs
  experience: {
    value: ILocalizedString; // "31+"
    label: ILocalizedString; // "Years of experience"
  };
  primaryButton: IHomeAboutButton;
  secondaryButton: IHomeAboutButton;
  images: IHomeAboutImage[]; // always exactly 2: first = higher arch, second = lower arch
  createdAt: Date;
  updatedAt: Date;
}

export const IMAGE_COUNT = 2;
export const MAX_PARAGRAPHS = 6;
export const MAX_CHIPS = 8;

// Content used to create the document (no DB fields)
export type IHomeAboutSeed = Omit<
  IHomeAbout,
  keyof Document | "singleton" | "createdAt" | "updatedAt"
>;
