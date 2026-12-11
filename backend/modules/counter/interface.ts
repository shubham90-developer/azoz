import { Document } from "mongoose";

export type Lang = "en" | "ar";

export interface ILocalizedString {
  en: string;
  ar: string;
}

export interface IMedia {
  url: string;
  publicId: string;
}

export interface ILocalizedMedia {
  en: IMedia[];
  ar: IMedia[];
}

// Icons the website knows how to draw. The frontend maps each key to an icon component.
export const COUNTER_ICONS = [
  "handshake",
  "building",
  "star",
  "globe",
  "users",
  "award",
  "trophy",
  "calendar",
  "smile",
  "map-pin",
] as const;

export type CounterIcon = (typeof COUNTER_ICONS)[number];

export interface ICounterStat {
  icon: CounterIcon;
  value: number; // the number the counter counts up to
  suffix: string; // "+" (can be empty)
  label: ILocalizedString; // "Years of Experience"
}

// One document for the whole site (singleton)
export interface ICounter extends Document {
  label: ILocalizedString; // small red heading: "Trusted by Leading Brands"
  title: ILocalizedString; // "Milestones that We Are Proud of Reaching"
  image: ILocalizedMedia; // building photo on the left (optional)
  stats: ICounterStat[]; // shown in this order

  createdAt: Date;
  updatedAt: Date;
}
