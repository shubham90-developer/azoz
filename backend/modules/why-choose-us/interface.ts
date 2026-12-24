import { Document } from "mongoose";

export interface ILocalizedString { en: string; ar: string }
export interface IMedia { url: string; publicId: string }

export interface WhyChooseUsData {
  title: ILocalizedString;
  paragraphs: ILocalizedString[];
  features: ILocalizedString[];
  image: IMedia;
}

export interface IWhyChooseUs extends Document, WhyChooseUsData {
  singleton: string;
  createdAt: Date;
  updatedAt: Date;
}
