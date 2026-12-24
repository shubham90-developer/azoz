import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export type ContactFieldKey =
  | "fullName"
  | "companyName"
  | "mobile"
  | "email"
  | "location"
  | "projectType"
  | "operableWallSystem"
  | "width"
  | "height"
  | "area"
  | "timeline"
  | "floorPlan"
  | "sitePhotos"
  | "details";
export interface ContactField {
  label: string;
  placeholder: string;
  required: boolean;
}
export interface LanguageContent {
  eyebrow: string;
  heading: string;
  description: string;
  address: string;
  email: string;
  phone: string;
  mapEmbedUrl: string;
  locationLabel: string;
  emailLabel: string;
  phoneLabel: string;
  formTitle: string;
  formDescription: string;
  submitLabel: string;
  successMessage: string;
  sections: string[];
  fields: Record<ContactFieldKey, ContactField>;
  options: Record<
    "location" | "projectType" | "operableWallSystem" | "timeline",
    string[]
  >;
}
export type Language = "en" | "ar";
export interface Catalogue {
  url: string;
  publicId: string;
  originalName: string;
}
export interface ContactContent extends LanguageContent {
  ar: LanguageContent;
  catalogueLabel: Record<Language, string>;
  catalogue: Record<Language, Catalogue | null>;
}
export const contactPageApi = createApi({
  reducerPath: "contactPageApi",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api",
  }),
  endpoints: (builder) => ({
    getContactPage: builder.query<ContactContent, void>({
      query: () => "/contact",
      transformResponse: (response: { data: ContactContent }) => response.data,
    }),
    submitQuotation: builder.mutation<
      { success: boolean; message: string; data: { _id: string } },
      FormData
    >({
      query: (body) => ({ url: "/contact/enquiries", method: "POST", body }),
    }),
  }),
});
export const { useGetContactPageQuery, useSubmitQuotationMutation } =
  contactPageApi;
