import { Schema, model } from "mongoose";

const t = (en: string, ar: string) => ({ en, ar });
const link = (en: string, ar: string, href: string) => ({
  label: t(en, ar),
  href,
});
const media = () => ({ url: "", publicId: "" });

export const localizedKeys = [
  "companyName",
  "tagline",
  "address",
  "officeHours",
  "footerDescription",
  "copyright",
  "footerQuickLinksTitle",
  "footerServicesTitle",
  "footerContactTitle",
  "headerFollowTitle",
  "whatsappCta",
  "footerHeading",
  "quoteLabel",
  "catalogueLabel",
  "menuEyebrow",
  "menuTitle",
  "menuText",
  "menuCta",
  "viewAllText",
] as const;
export const stringKeys = [
  "phone",
  "alternatePhone",
  "email",
  "whatsapp",
  "googleMapsUrl",
  "mapEmbedUrl",
  "quoteUrl",
  "catalogueUrl",
] as const;
export const linkKeys = [
  "navLinks",
  "quickLinks",
  "serviceLinks",
  "bottomLinks",
] as const;
export const socialKeys = [
  "instagram",
  "facebook",
  "youtube",
  "linkedin",
  "x",
  "pinterest",
] as const;
export const mediaKeys = ["logo", "footerLogo", "favicon"] as const;

const emirates: [string, string][] = [
  ["Abu Dhabi", "أبوظبي"],
  ["Dubai", "دبي"],
  ["Sharjah", "الشارقة"],
  ["Ajman", "عجمان"],
  ["Ras Al Khaimah", "رأس الخيمة"],
  ["Fujairah", "الفجيرة"],
  ["Al Ain", "العين"],
];

// Text that was hardcoded in TopBar, Navbar and Footer (Arabic is a draft, please review)
export const defaults = {
  companyName: t(
    "Altharwaneya Interior Solutions",
    "الثروانية للحلول الداخلية",
  ),
  tagline: t("AZOZ Operable Walls UAE", "عزوز للجدران المتحركة في الإمارات"),
  address: t(
    "M-02 - Building #19 - opp. Khalifa Bin Shakhbout Street, Seashell Building - Al Khalidiyah - W9 - Abu Dhabi",
    "مكتب M-02 - مبنى 19 - مقابل شارع خليفة بن شخبوط، مبنى سي شل - الخالدية - أبوظبي",
  ),
  officeHours: t("", ""),
  footerDescription: t(
    "Advanced operable walls, movable partitions and acoustic sliding folding wall solutions across the UAE & GCC.",
    "حلول جدران متحركة وفواصل متنقلة وعازلة للصوت في الإمارات ودول الخليج.",
  ),
  copyright: t(
    "©2026 AlTharwaneya Interior Solutions - Azoz. All rights reserved.",
    "©2026 الثروانية للحلول الداخلية - عزوز. جميع الحقوق محفوظة.",
  ),
  footerQuickLinksTitle: t("Quick Links", "روابط سريعة"),
  footerServicesTitle: t("Services", "خدماتنا"),
  footerContactTitle: t("Contact", "اتصل بنا"),
  headerFollowTitle: t("Follow us", "تابعونا"),
  whatsappCta: t("Chat on WhatsApp", "تواصل عبر واتساب"),
  footerHeading: t(
    "Altharwaneya Interior Solutions – AZOZ Operable Walls UAE",
    "الثروانية للحلول الداخلية – عزوز للجدران المتحركة",
  ),
  quoteLabel: t("Get a Free Quote", "احصل على عرض سعر مجاني"),
  catalogueLabel: t("Catalogue", "الكتالوج"),
  menuEyebrow: t("Our Services", "خدماتنا"),
  menuTitle: t(
    "Operable Walls across the UAE",
    "جدران متحركة في جميع أنحاء الإمارات",
  ),
  menuText: t(
    "Flexible partition solutions, supplied and installed in every emirate.",
    "حلول فواصل مرنة يتم توريدها وتركيبها في كل إمارة.",
  ),
  menuCta: t("Get a free quote", "احصل على عرض سعر"),
  viewAllText: t("View all services", "عرض كل الخدمات"),
  phone: "+971 2 517 5127",
  alternatePhone: "+971 52 2622 933",
  email: "info@atis-azoz.com",
  whatsapp: "+91 85510 29898",
  googleMapsUrl: "",
  mapEmbedUrl: "",
  quoteUrl: "/contact",
  catalogueUrl:
    "https://www.azozoperablewall.com/azoz-operable-wall-catalogue.pdf",
  socials: {
    instagram: "",
    facebook: "",
    youtube: "",
    linkedin: "",
    x: "",
    pinterest: "",
  },
  navLinks: [
    link("Home", "الرئيسية", "/"),
    link("About Us", "من نحن", "/about"),
    link("Our Services", "خدماتنا", "/services"),
    link("Projects", "المشاريع", "/projects"),
    link("Our Clients", "عملاؤنا", "/clients"),
    link("Faq's", "الأسئلة الشائعة", "/faq"),
    link("Insights", "المدونة", "/blog"),
    link("Contact Us", "اتصل بنا", "/contact"),
  ],
  quickLinks: [
    link("Home", "الرئيسية", "/"),
    link("About Us", "من نحن", "/about"),
    link("Services", "الخدمات", "/services"),
    link("Faq's", "الأسئلة الشائعة", "/faq"),
    link("Gallery", "المعرض", "/gallery"),
    link("Clients", "العملاء", "/clients"),
    link("Careers", "الوظائف", "/careers"),
  ],
  serviceLinks: emirates.map(([en, ar]) =>
    link(`Operable Wall ${en}`, `جدران متحركة ${ar}`, "/services"),
  ),
  bottomLinks: [
    link("Privacy Policy", "سياسة الخصوصية", "/privacy-policy"),
    link("Terms & Conditions", "الشروط والأحكام", "/terms"),
  ],
  serviceCards: emirates.map(([en, ar], i) => ({
    label: t(en, ar),
    tag: t("Operable Wall", "جدار متحرك"),
    href: `/services/operable-wall-${en.toLowerCase().replace(/ /g, "-")}/${i + 1}`,
    image: `/img/services/s${i + 1}.webp`,
  })),
};

const localized = new Schema(
  { en: { type: String, default: "" }, ar: { type: String, default: "" } },
  { _id: false },
);
const mediaSchema = new Schema(
  {
    url: { type: String, default: "" },
    publicId: { type: String, default: "" },
  },
  { _id: false },
);
const linkSchema = new Schema(
  { label: localized, href: String },
  { _id: false },
);
const cardSchema = new Schema(
  { label: localized, tag: localized, href: String, image: String },
  { _id: false },
);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const fields: Record<string, any> = {
  singleton: { type: String, unique: true, default: "site-settings" },
};
localizedKeys.forEach(
  (k) => (fields[k] = { type: localized, default: () => ({}) }),
);
stringKeys.forEach((k) => (fields[k] = { type: String, default: "" }));
linkKeys.forEach(
  (k) => (fields[k] = { type: [linkSchema], default: undefined }),
);
mediaKeys.forEach((k) => (fields[k] = { type: mediaSchema, default: media }));
fields.serviceCards = { type: [cardSchema], default: undefined };
fields.socials = Object.fromEntries(
  socialKeys.map((k) => [k, { type: String, default: "" }]),
);

export const SiteSettings = model(
  "SiteSettings",
  new Schema(fields, { timestamps: true }),
);
