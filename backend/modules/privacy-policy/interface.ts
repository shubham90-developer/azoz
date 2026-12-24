import { Document } from "mongoose";

export interface ILocalizedString { en: string; ar: string }
export interface IPolicySection { id: string; title: ILocalizedString; text: ILocalizedString }

export interface PrivacyPolicyData {
  description: ILocalizedString;
  lastUpdated: string;
  sections: IPolicySection[];
}

export interface IPrivacyPolicy extends Document, PrivacyPolicyData {
  singleton: string;
  createdAt: Date;
  updatedAt: Date;
}
