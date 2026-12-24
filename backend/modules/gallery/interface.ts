import { Document } from "mongoose";

export interface ILocalizedString { en: string; ar: string }
export interface IMedia { url: string; publicId: string }

export interface GalleryItemData {
  slug: string;
  title: ILocalizedString;
  category: ILocalizedString;
  order: number;
  isActive: boolean;
  image: IMedia;
}

export interface IGalleryItem extends Document, GalleryItemData {
  createdAt: Date;
  updatedAt: Date;
}
