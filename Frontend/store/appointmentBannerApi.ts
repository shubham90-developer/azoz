import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { Localized, BannerMedia as Media } from "./bannerApi";

// The public backend returns both English and Arabic values.
export interface AppointmentBanner {
  _id: string;
  singleton: string;
  title: Localized;
  description: Localized;
  image: Media;
  createdAt: string;
  updatedAt: string;
}

export const appointmentBannerApi = createApi({
  reducerPath: "appointmentBannerApi",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api",
  }),
  refetchOnMountOrArgChange: true,
  tagTypes: ["AppointmentBanner"],
  endpoints: (builder) => ({
    getAppointmentBanner: builder.query<AppointmentBanner, void>({
      query: () => "/appointment-banner",
      transformResponse: (res: { data: AppointmentBanner }) => res.data,
      providesTags: [{ type: "AppointmentBanner", id: "CONTENT" }],
    }),
  }),
});

export const { useGetAppointmentBannerQuery } = appointmentBannerApi;
