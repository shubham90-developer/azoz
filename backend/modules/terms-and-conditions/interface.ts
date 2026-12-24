import { Document } from "mongoose";

export interface ILocalizedString { en: string; ar: string }
export interface IPolicySection { id: string; title: ILocalizedString; text: ILocalizedString }

export interface TermsAndConditionsData {
  description: ILocalizedString;
  lastUpdated: string;
  sections: IPolicySection[];
}

export interface ITermsAndConditions extends Document, TermsAndConditionsData {
  singleton: string;
  createdAt: Date;
  updatedAt: Date;
}
