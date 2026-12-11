import type {
  ILocalizedString,
  ProjectCtaData,
  ProjectLabelsData,
  ProjectsSectionData,
} from "./interface";

// The Arabic text is a translation. Have a native speaker check it.
const l = (en: string, ar: string): ILocalizedString => ({ en, ar });

export const DEFAULT_PROJECT_LABELS: ProjectLabelsData = {
  eyebrow: l("Project", "مشروع"),
  overview: l("Overview", "نظرة عامة"),
  features: l("Key features", "الميزات الرئيسية"),
  specs: l("Technical specifications", "المواصفات الفنية"),
  applications: l("Applications", "التطبيقات"),
  otherProjects: l("Other Projects", "مشاريع أخرى"),
};

export const DEFAULT_PROJECT_CTA: ProjectCtaData = {
  badge: l("Free quote", "عرض سعر مجاني"),
  heading: l(
    "A safer, smarter tomorrow together.",
    "معاً نحو غدٍ أكثر أماناً وذكاءً.",
  ),
  text: l(
    "Talk to our team for a free site visit and quote anywhere in the UAE.",
    "تحدّث مع فريقنا للحصول على زيارة موقع مجانية وعرض سعر في أي مكان في الإمارات.",
  ),
  buttonLabel: l("Get a Free Quote", "احصل على عرض سعر مجاني"),
  buttonHref: "/contact",
};

export const makeDefaultProjectsSection = (): ProjectsSectionData => ({
  label: l("Our Projects", "مشاريعنا"),
  heading: l(
    "Design Made Real Showcasing Latest Projects",
    "تصاميم تتحوّل إلى واقع: أحدث مشاريعنا",
  ),
  description: l(
    "Discover recent projects that showcase creativity, craftsmanship, and exceptional execution.",
    "اكتشف أحدث مشاريعنا التي تجسّد الإبداع والحرفية والتنفيذ المتميّز.",
  ),
  sideText: l(
    "Explore our latest interior design projects, where creativity meets functionality to transform ideas into beautiful, inspiring spaces.",
    "استكشف أحدث مشاريعنا في التصميم الداخلي، حيث يلتقي الإبداع بالوظيفة لتحويل الأفكار إلى مساحات جميلة وملهمة.",
  ),
  cardLabel: l("Project", "مشروع"),
  viewMoreLabel: l("View More", "عرض المزيد"),
  viewMoreHref: "/projects",
});
