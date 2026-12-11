// src/store/projectsApi.ts
import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithAuth } from './baseQuery'

/* ---------- Types (mirror backend/modules/projects/interface.ts) ---------- */

export type Lang = 'en' | 'ar'
export type Localized = { en: string; ar: string }

export interface Media {
  url: string
  publicId: string
}

export interface LocalizedMedia {
  en: Media[]
  ar: Media[]
}

// Must match MAX_TAB_IMAGES in the backend
export const MAX_TAB_IMAGES = 10

export interface ProjectSpec {
  label: Localized
  value: Localized
}

/** Text of one detail-page tab. `_id` is sent for tabs that already exist. */
export interface ProjectTabText {
  _id?: string
  label: Localized
  overview: Localized[]
  features: Localized[]
  specs: ProjectSpec[]
  applications: Localized[]
}

export interface ProjectLabels {
  eyebrow: Localized
  overview: Localized
  features: Localized
  specs: Localized
  applications: Localized
  otherProjects: Localized
}

export interface ProjectCta {
  badge: Localized
  heading: Localized
  text: Localized
  buttonLabel: Localized
  buttonHref: string
}

export interface ProjectSeo {
  metaTitle: Localized
  metaDescription: Localized
}

/** Every text field of a project. Images are sent separately as files. */
export interface ProjectText {
  slug: string
  order: number
  isActive: boolean
  isFeatured: boolean
  showOnHome: boolean
  title: Localized
  tabs: ProjectTabText[]
  labels: ProjectLabels
  cta: ProjectCta
  seo: ProjectSeo
}

/** Full project as returned by GET /projects/admin. Dates arrive as ISO strings. */
export interface IProject extends Omit<ProjectText, 'tabs'> {
  _id: string
  tabs: (Required<Pick<ProjectTabText, '_id'>> & Omit<ProjectTabText, '_id'> & { images: LocalizedMedia })[]
  cardImage: LocalizedMedia
  ctaImage: LocalizedMedia
  seoImage: LocalizedMedia
  createdAt: string
  updatedAt: string
}

/** Header text above the projects grid (website /projects and home page) */
export interface ProjectsSectionText {
  label: Localized
  heading: Localized
  description: Localized
  sideText: Localized
  cardLabel: Localized
  viewMoreLabel: Localized
  viewMoreHref: string
}

export interface IProjectsSection extends ProjectsSectionText {
  _id: string
  updatedAt: string
}

/* ---------- Files ---------- */

export type SingleMediaKey = 'cardImage' | 'ctaImage' | 'seoImage'
export type LangFile = Partial<Record<Lang, File>>
export type LangFileList = Partial<Record<Lang, File[]>>

export interface ProjectFiles {
  /** cardImage / ctaImage / seoImage, one file per language */
  single?: Partial<Record<SingleMediaKey, LangFile>>
  /** gallery files to ADD; index = position in `text.tabs` */
  tabs?: LangFileList[]
}

/* ---------- Multipart builder ---------- */

const suffix = (lang: Lang) => (lang === 'en' ? 'En' : 'Ar')

// Objects and arrays go as JSON strings; the backend parses them back.
// File field names must match the controller: cardImageEn, tabImagesAr_1, ...
const buildFormData = (text: Partial<ProjectText>, files?: ProjectFiles, removePublicIds?: string[]) => {
  const fd = new FormData()

  Object.entries(text).forEach(([key, value]) => {
    if (value === undefined || value === null) return
    fd.append(key, typeof value === 'object' ? JSON.stringify(value) : String(value))
  })

  if (removePublicIds?.length) fd.append('removePublicIds', JSON.stringify(removePublicIds))

  Object.entries(files?.single ?? {}).forEach(([key, perLang]) => {
    ;(['en', 'ar'] as const).forEach((lang) => {
      const file = perLang?.[lang]
      if (file instanceof File) fd.append(`${key}${suffix(lang)}`, file)
    })
  })

  files?.tabs?.forEach((perLang, index) => {
    ;(['en', 'ar'] as const).forEach((lang) => {
      perLang?.[lang]?.forEach((file) => {
        if (file instanceof File) fd.append(`tabImages${suffix(lang)}_${index}`, file)
      })
    })
  })

  return fd
}

/* ---------- API slice ---------- */

export const projectsApi = createApi({
  reducerPath: 'projectsApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['Projects', 'ProjectsSection'],
  endpoints: (builder) => ({
    // admin-only: every project, including hidden ones, with both languages
    getAdminProjects: builder.query<IProject[], void>({
      query: () => '/projects/admin',
      transformResponse: (res: { data: IProject[] }) => res.data,
      providesTags: ['Projects'],
    }),

    createProject: builder.mutation<IProject, { text: ProjectText; files?: ProjectFiles }>({
      query: ({ text, files }) => ({
        url: '/projects',
        method: 'POST',
        body: buildFormData(text, files),
      }),
      transformResponse: (res: { data: IProject }) => res.data,
      invalidatesTags: ['Projects'],
    }),

    // Any part of `text` that is sent replaces the saved one,
    // so { isActive } alone is a valid quick update.
    updateProject: builder.mutation<IProject, { id: string; text: Partial<ProjectText>; files?: ProjectFiles; removePublicIds?: string[] }>({
      query: ({ id, text, files, removePublicIds }) => ({
        url: `/projects/${id}`,
        method: 'PATCH',
        body: buildFormData(text, files, removePublicIds),
      }),
      transformResponse: (res: { data: IProject }) => res.data,
      invalidatesTags: ['Projects'],
    }),

    deleteProject: builder.mutation<{ message: string }, string>({
      query: (id) => ({ url: `/projects/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Projects'],
    }),

    // Section header: no ?lang, so both languages come back
    getProjectsSection: builder.query<IProjectsSection, void>({
      query: () => '/projects/section',
      transformResponse: (res: { data: IProjectsSection }) => res.data,
      providesTags: ['ProjectsSection'],
    }),

    updateProjectsSection: builder.mutation<IProjectsSection, Partial<ProjectsSectionText>>({
      query: (body) => ({ url: '/projects/section', method: 'PATCH', body }),
      transformResponse: (res: { data: IProjectsSection }) => res.data,
      invalidatesTags: ['ProjectsSection'],
    }),
  }),
})

export const {
  useGetAdminProjectsQuery,
  useCreateProjectMutation,
  useUpdateProjectMutation,
  useDeleteProjectMutation,
  useGetProjectsSectionQuery,
  useUpdateProjectsSectionMutation,
} = projectsApi
