import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { Localized } from "./bannerApi";

// The public backend returns both English and Arabic values.
export interface PolicySection {
  id: string;
  title: Localized;
  text: Localized;
}

export interface TermsAndConditions {
  _id: string;
  singleton: string;
  description: Localized;
  lastUpdated: string;
  sections: PolicySection[];
  createdAt: string;
  updatedAt: string;
}

export const termsAndConditionsApi = createApi({
  reducerPath: "termsAndConditionsApi",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api",
  }),
  refetchOnMountOrArgChange: true,
  tagTypes: ["TermsAndConditions"],
  endpoints: (builder) => ({
    getTermsAndConditions: builder.query<TermsAndConditions, void>({
      query: () => "/terms-and-conditions",
      transformResponse: (res: { data: TermsAndConditions }) => res.data,
      providesTags: [{ type: "TermsAndConditions", id: "CONTENT" }],
    }),
  }),
});

export const { useGetTermsAndConditionsQuery } = termsAndConditionsApi;
