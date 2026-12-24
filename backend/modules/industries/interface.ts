import { Document } from "mongoose";

export interface ILocalizedString { en: string; ar: string }
export interface IMedia { url: string; publicId: string }

export interface IndustryData {
  slug: string;
  title: ILocalizedString;
  summary: ILocalizedString;
  description: ILocalizedString;
  needs: ILocalizedString[];
  serviceIds: string[];
  order: number;
  isActive: boolean;
  image: IMedia;
}

export interface IIndustry extends Document, IndustryData {
  createdAt: Date;
  updatedAt: Date;
}
