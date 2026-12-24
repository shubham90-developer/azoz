import { Document } from "mongoose";

export interface ILocalizedString { en: string; ar: string }
export interface IMedia { url: string; publicId: string }

export interface AppointmentBannerData {
  title: ILocalizedString;
  description: ILocalizedString;
  image: IMedia;
}

export interface IAppointmentBanner extends Document, AppointmentBannerData {
  singleton: string;
  createdAt: Date;
  updatedAt: Date;
}
