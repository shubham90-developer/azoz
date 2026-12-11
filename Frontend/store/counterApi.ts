import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

/* ---------- Types (mirror the backend interface) ---------- */

export type Localized = { en: string; ar: string };

export type CounterIcon =
  | "handshake"
  | "building"
  | "star"
  | "globe"
  | "users"
  | "award"
  | "trophy"
  | "calendar"
  | "smile"
  | "map-pin";

export interface CounterStat {
  icon: CounterIcon;
  value: number;
  suffix: string;
  label: Localized;
}

export interface Counter {
  _id: string;
  label: Localized;
  title: Localized;
  image: {
    en: { url: string; publicId: string }[];
    ar: { url: string; publicId: string }[];
  };
  stats: CounterStat[];
}

/* ---------- API slice (public site only reads) ---------- */

export const counterApi = createApi({
  reducerPath: "counterApi",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api",
  }),
  tagTypes: ["Counter"],
  endpoints: (builder) => ({
    getCounter: builder.query<Counter, void>({
      query: () => "/counter",
      transformResponse: (res: { data: Counter }) => res.data,
      providesTags: ["Counter"],
    }),
  }),
});

export const { useGetCounterQuery } = counterApi;
