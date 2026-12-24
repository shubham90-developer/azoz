import { Document } from "mongoose";

export interface ILocalizedString { en: string; ar: string }

export interface TestimonialData {
  slug: string;
  clientName: ILocalizedString;
  company: ILocalizedString;
  role: ILocalizedString;
  city: ILocalizedString;
  quote: ILocalizedString;
  rating: number;
  order: number;
  isActive: boolean;
}

export interface ITestimonial extends Document, TestimonialData {
  createdAt: Date;
  updatedAt: Date;
}
