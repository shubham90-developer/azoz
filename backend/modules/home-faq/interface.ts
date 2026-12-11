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

export interface IFaqQuestion {
  _id?: unknown;
  question: ILocalizedString;
  answer: ILocalizedString;
  isActive: boolean;
}

// A tab: "General", "Project", "Support"
export interface IFaqCategory {
  _id?: unknown;
  name: ILocalizedString;
  isActive: boolean;
  questions: IFaqQuestion[]; // shown in this order
}

// The intro video card on the left
export interface IFaqVideo {
  youtubeId: ILocalizedString; // 11-character YouTube id, one per language
  poster: ILocalizedMedia; // preview image before the video plays
  introLabel: ILocalizedString; // "Intro video"
  caption: ILocalizedString; // "Meet the team behind your space"
  playLabel: ILocalizedString; // screen-reader label of the play button
}

// One document for the whole site (singleton)
export interface IHomeFaq extends Document {
  label: ILocalizedString; // "Frequently Asked Questions"
  title: ILocalizedString; // "Got questions? Start here"
  description: ILocalizedString;
  tabsLabel: ILocalizedString; // screen-reader label of the category tabs
  video: IFaqVideo;
  categories: IFaqCategory[]; // shown as tabs in this order

  createdAt: Date;
  updatedAt: Date;
}
