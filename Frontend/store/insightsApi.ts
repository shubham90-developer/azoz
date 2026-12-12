import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

/* ---------- Types (mirror backend/modules/dynamic-insights) ---------- */

export type Lang = "en" | "ar";

export type Localized = { en: string; ar: string };

export interface InsightImage {
  url: string;
  publicId: string;
}

// Images are stored per language; the API does not flatten them
export type LocalizedImage = { en: InsightImage[]; ar: InsightImage[] };

export type InsightFieldType =
  | "text"
  | "textarea"
  | "number"
  | "boolean"
  | "date"
  | "url"
  | "email"
  | "select"
  | "multiselect"
  | "image";

export interface InsightFieldOption {
  value: string;
  label: Localized;
}

export interface InsightField {
  _id: string;
  key: string;
  label: Localized;
  helpText?: Localized;
  group: string;
  type: InsightFieldType;
  required: boolean;
  localized: boolean;
  filterable: boolean;
  options: InsightFieldOption[];
  min: number | null;
  max: number | null;
  active: boolean;
  order: number;
}

/**
 * One published insight. The fields below come from the seeded field list.
 * Fields added later in the admin appear on the record too, but the page only
 * shows the keys listed here, so a new key needs a line in the components.
 */
export interface InsightRecord {
  _id: string;
  status: "draft" | "published";
  publishedAt: string | null;
  order: number;
  createdAt: string;
  updatedAt: string;

  title?: Localized;
  summary?: Localized;
  category?: string;
  tags?: string[];
  readTimeMinutes?: number;
  featured?: boolean;
  sourceUrl?: string;
  coverImage?: LocalizedImage;

  // Optional fields. Add them in the admin to show these parts on the article page.
  body?: Localized; // paragraphs separated by a blank line
  quote?: Localized;
  quoteBy?: Localized;
  author?: Localized;
  authorRole?: Localized;
  authorBio?: Localized;
}

export type FilterValue = string | number | boolean | string[];

export interface InsightListArgs {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  filters?: Record<string, FilterValue>;
}

export interface InsightList {
  items: InsightRecord[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/* ---------- API ---------- */

// Public endpoints need no token
export const insightsApi = createApi({
  reducerPath: "insightsApi",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api",
  }),
  endpoints: (b) => ({
    // Active field definitions (used for option labels)
    getInsightFields: b.query<InsightField[], void>({
      query: () => "/dynamic-insights/fields",
      transformResponse: (r: { data: InsightField[] }) => r.data,
    }),

    // Published insights only; the backend hides drafts and scheduled items
    getInsights: b.query<InsightList, InsightListArgs | undefined>({
      query: (args) => {
        const params = new URLSearchParams();
        if (args?.page) params.set("page", String(args.page));
        if (args?.limit) params.set("limit", String(args.limit));
        if (args?.search) params.set("search", args.search);
        if (args?.sortBy) params.set("sortBy", args.sortBy);
        if (args?.sortOrder) params.set("sortOrder", args.sortOrder);
        if (args?.filters && Object.keys(args.filters).length > 0) {
          params.set("filters", JSON.stringify(args.filters));
        }
        const qs = params.toString();
        return `/dynamic-insights${qs ? `?${qs}` : ""}`;
      },
      transformResponse: (r: { data: InsightList }) => r.data,
    }),

    getInsightById: b.query<InsightRecord, string>({
      query: (id) => `/dynamic-insights/${id}`,
      transformResponse: (r: { data: InsightRecord }) => r.data,
    }),
  }),
});

export const {
  useGetInsightFieldsQuery,
  useGetInsightsQuery,
  useGetInsightByIdQuery,
} = insightsApi;
