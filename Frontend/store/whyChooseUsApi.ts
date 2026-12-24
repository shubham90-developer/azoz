import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { Localized, BannerMedia as Media } from "./bannerApi";

// The public backend returns both English and Arabic values.
export interface WhyChooseUs {
  _id: string;
  singleton: string;
  title: Localized;
  paragraphs: Localized[];
  features: Localized[];
  image: Media;
  createdAt: string;
  updatedAt: string;
}

export const whyChooseUsApi = createApi({
  reducerPath: "whyChooseUsApi",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api",
  }),
  refetchOnMountOrArgChange: true,
  tagTypes: ["WhyChooseUs"],
  endpoints: (builder) => ({
    getWhyChooseUs: builder.query<WhyChooseUs, void>({
      query: () => "/why-choose-us",
      transformResponse: (res: { data: WhyChooseUs }) => res.data,
      providesTags: [{ type: "WhyChooseUs", id: "CONTENT" }],
    }),
  }),
});

export const { useGetWhyChooseUsQuery } = whyChooseUsApi;
