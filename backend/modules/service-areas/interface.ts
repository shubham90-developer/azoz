import { Document } from "mongoose";

export interface ILocalizedString { en: string; ar: string }
export interface IMedia { url: string; publicId: string }

export interface ServiceAreaData {
  slug: string;
  title: ILocalizedString;
  description: ILocalizedString;
  order: number;
  isActive: boolean;
  image: IMedia;
}

export interface IServiceArea extends Document, ServiceAreaData {
  createdAt: Date;
  updatedAt: Date;
}
