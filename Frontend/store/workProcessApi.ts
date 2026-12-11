import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

/* ---------- Types (mirror the backend interface) ---------- */

export type Localized = { en: string; ar: string };

export type WorkProcessIcon =
  | "compass"
  | "lightbulb"
  | "ruler"
  | "clipboard-check"
  | "tools"
  | "truck"
  | "check-circle"
  | "people"
  | "gear"
  | "search"
  | "layers"
  | "pencil";

export interface WorkProcessStep {
  icon: WorkProcessIcon;
  title: Localized;
  text: Localized;
}

export interface WorkProcess {
  _id: string;
  label: Localized;
  watermark: Localized;
  title: Localized;
  description: Localized;
  stepLabel: Localized;
  steps: WorkProcessStep[];
}

/* ---------- API slice (public site only reads) ---------- */

export const workProcessApi = createApi({
  reducerPath: "workProcessApi",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api",
  }),
  tagTypes: ["WorkProcess"],
  endpoints: (builder) => ({
    getWorkProcess: builder.query<WorkProcess, void>({
      query: () => "/work-process",
      transformResponse: (res: { data: WorkProcess }) => res.data,
      providesTags: ["WorkProcess"],
    }),
  }),
});

export const { useGetWorkProcessQuery } = workProcessApi;
