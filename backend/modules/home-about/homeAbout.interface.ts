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

export interface IBreadcrumb {
  eyebrow: ILocalizedString;
  title: ILocalizedString;
  accent: ILocalizedString;
  homeLabel: ILocalizedString;
  currentLabel: ILocalizedString;
  image: IMedia;
}
export interface ICard {
  title: ILocalizedString;
  text: ILocalizedString;
}
export interface IValue extends ICard {
  icon: string;
}
export interface IMember {
  key: string; // stable id, keeps the photo with the person when reordering
  name: ILocalizedString;
  role: ILocalizedString;
  photo: IMedia;
  linkedin: string;
  email: string;
}
export interface ISectionHead {
  badge: ILocalizedString;
  title: ILocalizedString;
}
export interface IAboutSections {
  seo: { title: string; description: string };
  breadcrumb: IBreadcrumb;
  overview: ISectionHead & { description: ILocalizedString; cards: ICard[] };
  values: ISectionHead & { items: IValue[] };
  team: ISectionHead & { description: ILocalizedString; members: IMember[] };
}
export const SECTION_KEYS = [
  "seo",
  "breadcrumb",
  "overview",
  "values",
  "team",
] as const;
export const ICONS = [
  "award",
  "shield",
  "lightbulb",
  "hand",
  "heart",
  "flame",
  "arrows",
] as const;
export const MAX_CARDS = 8;
export const MAX_VALUES = 12;
export const MAX_MEMBERS = 12;

// Single document for the "About Us" block on the home page
export interface IHomeAbout extends Document, IAboutSections {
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
