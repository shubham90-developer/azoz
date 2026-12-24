import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { Localized } from "./bannerApi";

// The public backend returns both English and Arabic values.
export interface PolicySection {
  id: string;
  title: Localized;
  text: Localized;
}

export interface PrivacyPolicy {
  _id: string;
  singleton: string;
  description: Localized;
  lastUpdated: string;
  sections: PolicySection[];
  createdAt: string;
  updatedAt: string;
}

export const privacyPolicyApi = createApi({
  reducerPath: "privacyPolicyApi",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api",
  }),
  refetchOnMountOrArgChange: true,
  tagTypes: ["PrivacyPolicy"],
  endpoints: (builder) => ({
    getPrivacyPolicy: builder.query<PrivacyPolicy, void>({
      query: () => "/privacy-policy",
      transformResponse: (res: { data: PrivacyPolicy }) => res.data,
      providesTags: [{ type: "PrivacyPolicy", id: "CONTENT" }],
    }),
  }),
});

export const { useGetPrivacyPolicyQuery } = privacyPolicyApi;
