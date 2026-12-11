import { Document } from "mongoose";

/* ------------------------------------------------------------------ */
/*  Shared building blocks (same shapes as services / home-banner)     */
/* ------------------------------------------------------------------ */

export type Lang = "en" | "ar";

export interface ILocalizedString {
  en: string;
  ar: string;
}

export interface IMedia {
  url: string;
  publicId: string;
}

export interface ILocalizedMedia {
  en: IMedia[];
  ar: IMedia[];
}

// Most gallery images a single tab may hold, per language
export const MAX_TAB_IMAGES = 10;

/* ------------------------------------------------------------------ */
/*  Project document  (/projects grid, home grid, detail page)         */
/* ------------------------------------------------------------------ */

// One row of the "Technical specifications" table  (ProjectsDetails.tsx)
export interface IProjectSpec {
  label: ILocalizedString; // "Panel thickness"
  value: ILocalizedString; // "100 mm"
}

// One tab of the detail page, e.g. "100mm" / "110mm"  (ProjectsDetails.tsx)
export interface IProjectTab {
  label: ILocalizedString; // tab button text, "100mm"
  overview: ILocalizedString[]; // each paragraph is one entry
  features: ILocalizedString[]; // "Top-hung track system", ...
  specs: IProjectSpec[];
  applications: ILocalizedString[]; // "Offices", "Meeting rooms", ...
  images: ILocalizedMedia; // gallery (big image + thumbnails)
}

// Headings on the detail page. Every project starts with the defaults,
// so the admin only changes them when needed.
export type ProjectLabelsData = {
  eyebrow: ILocalizedString; // "Project" (small text above the name)
  overview: ILocalizedString; // "Overview"
  features: ILocalizedString; // "Key features"
  specs: ILocalizedString; // "Technical specifications"
  applications: ILocalizedString; // "Applications"
  otherProjects: ILocalizedString; // "Other Projects" (sidebar)
};

// "Free quote" banner in the sidebar
export type ProjectCtaData = {
  badge: ILocalizedString; // "Free quote"
  heading: ILocalizedString; // "A safer, smarter tomorrow together."
  text: ILocalizedString; // "Talk to our team for a free site visit ..."
  buttonLabel: ILocalizedString; // "Get a Free Quote"
  buttonHref: string; // "/contact"
  // ctaImage: stored on the document (media)
};

export type ProjectSeoData = {
  metaTitle: ILocalizedString;
  metaDescription: ILocalizedString;
};

// Text-only part of a project. This is what the admin form sends as JSON.
export type ProjectTextData = {
  slug: string; // used in the URL: /projects/<slug>/<id>
  order: number; // position in lists, lowest first
  isActive: boolean; // hide without deleting
  isFeatured: boolean; // large tile in the /projects bento grid
  showOnHome: boolean; // appears in the home page "Our Projects" grid

  title: ILocalizedString; // card title and detail page heading
  tabs: IProjectTab[];
  labels: ProjectLabelsData;
  cta: ProjectCtaData;
  seo: ProjectSeoData;
};

// Single-image fields, uploaded as files and stored as { url, publicId }
export type ProjectMediaData = {
  cardImage: ILocalizedMedia; // grid tile + sidebar thumbnail
  ctaImage: ILocalizedMedia; // background of the "Free quote" banner (optional)
  seoImage: ILocalizedMedia; // Open Graph image (optional)
};

export interface IProject extends Document, ProjectTextData, ProjectMediaData {
  createdAt: Date;
  updatedAt: Date;
}

/* ------------------------------------------------------------------ */
/*  Section text  (header above the grid on /projects and home)        */
/* ------------------------------------------------------------------ */

export type ProjectsSectionData = {
  label: ILocalizedString; // "Our Projects"
  heading: ILocalizedString; // "Design Made Real Showcasing Latest Projects"
  description: ILocalizedString; // left paragraph
  sideText: ILocalizedString; // right paragraph (next to the border)
  cardLabel: ILocalizedString; // "Project" (small text on every grid tile)
  viewMoreLabel: ILocalizedString; // home page button "View More"
  viewMoreHref: string; // "/projects"
};

export interface IProjectsSection extends Document, ProjectsSectionData {
  singleton: string;
  createdAt: Date;
  updatedAt: Date;
}

/* ------------------------------------------------------------------ */
/*  API response shapes (what the website receives for ?lang=en|ar)    */
/* ------------------------------------------------------------------ */

// Every ILocalizedString becomes string, every ILocalizedMedia becomes IMedia[]
export type Localized<T> = T extends ILocalizedString
  ? string
  : T extends ILocalizedMedia
    ? IMedia[]
    : T extends (infer U)[]
      ? Localized<U>[]
      : T extends object
        ? { [K in keyof T]: Localized<T[K]> }
        : T;

export type ProjectListItem = {
  _id: string;
  slug: string;
  order: number;
  isFeatured: boolean;
  showOnHome: boolean;
  title: string;
  cardImage: IMedia[];
};

export type ProjectDetail = Localized<
  Omit<IProject, keyof Document | "createdAt" | "updatedAt">
> & { _id: string; related: ProjectListItem[] };
