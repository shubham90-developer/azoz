import { Document } from "mongoose";

export type Lang = "en" | "ar";

// Generic localized value: one entry per language
export interface ILocalized<T> {
  en: T;
  ar: T;
}

export interface ILocalizedString extends ILocalized<string> {}

export interface IMedia {
  url: string;
  publicId: string;
}

export interface ILocalizedMedia {
  en: IMedia[];
  ar: IMedia[];
}

// "EXPLORE OUR SERVICES" button
export interface ICtaButton {
  label: ILocalizedString;
  href: ILocalizedString; // localized in case the Arabic site uses /ar/... URLs
}

// "1,000+" / "Skilled Professionals"
export interface IBannerStat {
  value: ILocalizedString; // localized so Arabic can use its own digits or "+" position
  label: ILocalizedString;
}

// Text-only fields of a banner (no _id, timestamps, or media)
export type BannerTextData = {
  eyebrow: ILocalizedString; // small line above the title: "ALTHARWANEYA INTERIOR SOLUTIONS"

  // Title is split in three so the middle part can be highlighted
  titleStart: ILocalizedString; // "Altharwaneya Interior Solutions"
  titleHighlight: ILocalizedString; // "Azoz Operable ,"  (blue)
  titleEnd: ILocalizedString; // "Wall UAE"

  description: ILocalizedString; // paragraph under the title
  cta: ICtaButton;
  sideNote: ILocalizedString; // text next to the button

  stats: IBannerStat[];

  verticalText: ILocalizedString; // rotated text in the right-hand strip

  order: number; // slide position, lowest first
};

export interface IBanner extends Document, BannerTextData {
  bgImages: ILocalizedMedia;
  bgVideos: ILocalizedMedia;

  createdAt: Date;
  updatedAt: Date;
}
