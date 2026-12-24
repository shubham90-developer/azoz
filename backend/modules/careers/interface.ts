import { Document } from "mongoose";

export interface ILocalizedString { en: string; ar: string }
export interface IMedia { url: string; publicId: string }

export interface CareerData {
  slug: string;
  title: ILocalizedString;
  employmentType: ILocalizedString;
  location: ILocalizedString;
  summary: ILocalizedString;
  postedAt: string;
  salary: ILocalizedString;
  vacancies: number;
  overview: ILocalizedString[];
  experience: ILocalizedString[];
  requirements: ILocalizedString[];
  qualifications: ILocalizedString[];
  responsibilities: ILocalizedString[];
  order: number;
  isActive: boolean;
  image: IMedia;
}

export interface ICareer extends Document, CareerData {
  createdAt: Date;
  updatedAt: Date;
}
