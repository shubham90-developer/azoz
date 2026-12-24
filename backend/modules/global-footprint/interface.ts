import { Document } from "mongoose";

export interface ILocalizedString { en: string; ar: string }
export interface IMedia { url: string; publicId: string }

export interface GlobalFootprintData {
  slug: string;
  country: ILocalizedString;
  city: ILocalizedString;
  officeType: ILocalizedString;
  officeName: ILocalizedString;
  address: ILocalizedString;
  description: ILocalizedString;
  latitude: number;
  longitude: number;
  order: number;
  isActive: boolean;
  image: IMedia;
}

export interface IGlobalFootprint extends Document, GlobalFootprintData {
  createdAt: Date;
  updatedAt: Date;
}
