import { Document } from "mongoose";

/* ------------------------------------------------------------------ */
/*  Shared building blocks (same shapes as home-banner / work-process) */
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

// Icons the website knows how to draw. The frontend maps each key to a react-icons component
// (e.g. "layout-grid" -> LuLayoutGrid). Add a key here AND in the frontend icon map together.
export const SERVICE_ICONS = [
  // service card icons (Services.tsx)
  "landmark",
  "building",
  "library",
  "anchor",
  "mountain",
  "sprout",
  "waves",
  // benefits (Benefits.tsx)
  "layout-grid",
  "volume",
  "piggy-bank",
  "paintbrush",
  "repeat",
  // why choose us (WhyChooseUs.tsx)
  "search",
  "clipboard-list",
  "award",
  "globe",
  "settings",
  // extras
  "shield-check",
  "clock",
  "wrench",
  "star",
] as const;

export type ServiceIcon = (typeof SERVICE_ICONS)[number];

/* ------------------------------------------------------------------ */
/*  Page sections                                                      */
/* ------------------------------------------------------------------ */

// 1. Listing card on /services  (Services.tsx)
export type ServiceCardData = {
  title: ILocalizedString; // "Operable Wall"
  tagline: ILocalizedString; // "Abu Dhabi" (small blue text above the title)
  description: ILocalizedString; // text revealed on hover
  icon: ServiceIcon; // round icon top-left of the card
  // cardImage: stored on the document (media)
};

// 2. Hero block at top of the detail page  (ServicesDetails.tsx)
export type ServiceHeroData = {
  eyebrow: ILocalizedString; // "ALTHARWANEYA INTERIOR SOLUTIONS"
  heading: ILocalizedString; // "Operable Wall Abu Dhabi | Movable Wall Systems & ..."
  paragraph: ILocalizedString; // "Looking for Operable Wall Ajman solutions? ..."
  contactButtonLabel: ILocalizedString; // "Contact Us"
  contactButtonHref: string; // "/contact"
  phone: string; // "+971 2 517 5127" (same for both languages)
  // heroImage: stored on the document (media)
};

// 3. Overview + two photos  (Overview.tsx)
export interface IServicePhoto {
  image: ILocalizedMedia;
  alt: ILocalizedString;
}

export type ServiceOverviewData = {
  heading: ILocalizedString; // "Overview"
  paragraphs: ILocalizedString[]; // each paragraph is one entry
};

// 4. "What is an operable wall?" + applications grid  (Overview.tsx)
export type ServiceWhatIsData = {
  heading: ILocalizedString; // "What Is An Operable Wall?"
  text: ILocalizedString;
  applications: ILocalizedString[]; // "Hotels", "Exhibition Centers", ...
};

// 5. System types, e.g. Type 100 / Type 200  (Overview.tsx)
export interface IServiceSystemType {
  heading: ILocalizedString; // "Our Operable Wall Systems"
  name: ILocalizedString; // "Type 100"
  text: ILocalizedString; // "is designed for commercial applications ..."
  featuresLabel: ILocalizedString; // "Features"
  features: ILocalizedString[]; // "Up to 35dB Acoustic Performance", ...
}

// 6. Benefits  (Benefits.tsx)
export interface IServiceBenefit {
  icon: ServiceIcon;
  title: ILocalizedString;
  text: ILocalizedString;
}

export type ServiceBenefitsData = {
  heading: ILocalizedString; // "Benefits Of Operable Wall Systems"
  items: IServiceBenefit[]; // numbered 01, 02... in this order
};

// 7. Areas we serve  (Places.tsx)
export type ServicePlacesData = {
  label: ILocalizedString; // "Areas We Serve in Ajman"
  heading: ILocalizedString; // "We provide operable wall installation services throughout:"
  places: ILocalizedString[]; // "Ajman City", "Al Nuaimiya", ...
};

// 8. Why choose us  (WhyChooseUs.tsx)
export interface IServiceWhyItem {
  icon: ServiceIcon;
  title: ILocalizedString;
  text: ILocalizedString;
}

export type ServiceWhyChooseUsData = {
  label: ILocalizedString; // "Why Choose Us"
  heading: ILocalizedString;
  items: IServiceWhyItem[];
};

// 9. FAQ  (Faq.tsx)
export interface IServiceFaqItem {
  question: ILocalizedString;
  answer: ILocalizedString;
}

export type ServiceFaqData = {
  label: ILocalizedString; // "FAQ"
  heading: ILocalizedString; // "Frequently asked questions"
  description: ILocalizedString;
  items: IServiceFaqItem[];
};

// 10. SEO (replaces the hard-coded `metadata` in page.tsx)
export type ServiceSeoData = {
  metaTitle: ILocalizedString;
  metaDescription: ILocalizedString;
};

/* ------------------------------------------------------------------ */
/*  Document                                                           */
/* ------------------------------------------------------------------ */

// Text-only part of a service (no _id, timestamps or media).
// This is what the admin form sends as JSON.
export type ServiceTextData = {
  slug: string; // used in the URL: /services/<slug>/<id>
  order: number; // position in lists, lowest first
  isActive: boolean; // hide without deleting

  card: ServiceCardData;
  hero: ServiceHeroData;
  overview: ServiceOverviewData;
  whatIs: ServiceWhatIsData;
  systemTypes: IServiceSystemType[];
  benefits: ServiceBenefitsData;
  places: ServicePlacesData;
  whyChooseUs: ServiceWhyChooseUsData;
  faq: ServiceFaqData;
  seo: ServiceSeoData;
};

// Image fields, uploaded as files (multipart) and stored as { url, publicId }.
export type ServiceMediaData = {
  cardImage: ILocalizedMedia; // photo on the /services listing card
  heroImage: ILocalizedMedia; // arch-shaped image in the hero block
  overviewPhotos: IServicePhoto[]; // the two photos under "Overview"
  seoImage: ILocalizedMedia; // Open Graph image (optional)
};

export interface IService extends Document, ServiceTextData, ServiceMediaData {
  createdAt: Date;
  updatedAt: Date;
}

/* ------------------------------------------------------------------ */
/*  API response shapes (what the website receives for ?lang=en|ar)    */
/* ------------------------------------------------------------------ */

// Flattened version of a type: every ILocalizedString becomes string,
// every ILocalizedMedia becomes IMedia[]. Handy for the public frontend.
export type Localized<T> = T extends ILocalizedString
  ? string
  : T extends ILocalizedMedia
    ? IMedia[]
    : T extends (infer U)[]
      ? Localized<U>[]
      : T extends object
        ? { [K in keyof T]: Localized<T[K]> }
        : T;

export type ServiceListItem = {
  _id: string;
  slug: string;
  order: number;
  card: Localized<ServiceCardData>;
  cardImage: IMedia[];
};

export type ServiceDetail = Localized<
  Omit<IService, keyof Document | "createdAt" | "updatedAt">
> & { _id: string };
