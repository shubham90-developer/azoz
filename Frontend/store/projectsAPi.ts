import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

/* ---------- Types (mirror backend/modules/projects/interface.ts) ---------- */
// Every endpoint is called with ?lang=en|ar, so the backend already turns each
// { en, ar } pair into a plain string (falling back to English when the Arabic
// text or image is missing).

export type Lang = "en" | "ar";

export interface ProjectMedia {
  url: string;
  publicId: string;
}

// GET /projects?lang=xx  (grid tiles, also used for "Other Projects")
export interface ProjectListItem {
  _id: string;
  slug: string;
  order: number;
  isFeatured: boolean;
  showOnHome: boolean;
  title: string;
  cardImage: ProjectMedia[];
}

export interface ProjectSpec {
  label: string;
  value: string;
}

export interface ProjectTab {
  _id: string;
  label: string;
  overview: string[];
  features: string[];
  specs: ProjectSpec[];
  applications: string[];
  images: ProjectMedia[];
}

export interface ProjectLabels {
  eyebrow: string;
  overview: string;
  features: string;
  specs: string;
  applications: string;
  otherProjects: string;
}

export interface ProjectCta {
  badge: string;
  heading: string;
  text: string;
  buttonLabel: string;
  buttonHref: string;
}

// GET /projects/:id?lang=xx
export interface ProjectDetail extends ProjectListItem {
  isActive: boolean;
  tabs: ProjectTab[];
  labels: ProjectLabels;
  cta: ProjectCta;
  seo: { metaTitle: string; metaDescription: string };
  ctaImage: ProjectMedia[];
  seoImage: ProjectMedia[];
  related: ProjectListItem[]; // other active projects for the sidebar
}

// GET /projects/section?lang=xx  (header above both grids)
export interface ProjectsSection {
  label: string;
  heading: string;
  description: string;
  sideText: string;
  cardLabel: string;
  viewMoreLabel: string;
  viewMoreHref: string;
}

export interface ProjectsListArgs {
  lang: Lang;
  home?: boolean; // only projects marked "show on home page"
  limit?: number;
}

/* ---------- API slice (public site only reads) ---------- */

export const projectsApi = createApi({
  reducerPath: "projectsApi",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api",
  }),
  tagTypes: ["Project", "ProjectsSection"],
  endpoints: (builder) => ({
    // The language is part of the cache key, so EN and AR are cached separately
    getProjects: builder.query<ProjectListItem[], ProjectsListArgs>({
      query: ({ lang, home, limit }) => ({
        url: "/projects",
        params: {
          lang,
          ...(home ? { home: "true" } : {}),
          ...(limit ? { limit } : {}),
        },
      }),
      transformResponse: (res: { data: ProjectListItem[] }) => res.data ?? [],
      providesTags: (result) => [
        { type: "Project", id: "LIST" },
        ...(result ?? []).map((p) => ({ type: "Project" as const, id: p._id })),
      ],
    }),

    getProjectById: builder.query<ProjectDetail, { id: string; lang: Lang }>({
      query: ({ id, lang }) => ({
        url: `/projects/${encodeURIComponent(id)}`,
        params: { lang },
      }),
      transformResponse: (res: { data: ProjectDetail }) => res.data,
      providesTags: (_result, _error, { id }) => [{ type: "Project", id }],
    }),

    getProjectsSection: builder.query<ProjectsSection, Lang>({
      query: (lang) => ({ url: "/projects/section", params: { lang } }),
      transformResponse: (res: { data: ProjectsSection }) => res.data,
      providesTags: ["ProjectsSection"],
    }),
  }),
});

export const {
  useGetProjectsQuery,
  useGetProjectByIdQuery,
  useGetProjectsSectionQuery,
} = projectsApi;
