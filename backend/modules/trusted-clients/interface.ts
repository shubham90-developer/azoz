import { Document } from "mongoose";

export type Lang = "en" | "ar";

export interface ILocalizedString {
  en: string;
  ar: string;
}

export interface IMedia {
  url: string;
  publicId: string;
}

// Text fields of the "Trusted by 500+ clients" strip
export type TrustedClientsTextData = {
  trustedLabel: ILocalizedString; // "Trusted by"
  count: ILocalizedString; // "500+" (highlighted)
  countLabel: ILocalizedString; // "clients"
  linkLabel: ILocalizedString; // "Our Clients"
  linkHref: string; // "/clients" (same for both languages)
};

// One document for the whole site (singleton)
export interface ITrustedClients extends Document, TrustedClientsTextData {
  logos: IMedia[]; // client logos in the sliding strip, same for both languages

  createdAt: Date;
  updatedAt: Date;
}
