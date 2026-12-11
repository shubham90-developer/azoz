import { useGetProjectsSectionQuery } from "@/store/projectsAPi";
import type { Lang, ProjectsSection } from "@/store/projectsAPi";

// Shown until the section text arrives (or if it can't be loaded),
// so the heading is never empty. Same text as the backend defaults.
export const SECTION_FALLBACK: Record<Lang, ProjectsSection> = {
  en: {
    label: "Our Projects",
    heading: "Design Made Real Showcasing Latest Projects",
    description:
      "Discover recent projects that showcase creativity, craftsmanship, and exceptional execution.",
    sideText:
      "Explore our latest interior design projects, where creativity meets functionality to transform ideas into beautiful, inspiring spaces.",
    cardLabel: "Project",
    viewMoreLabel: "View More",
    viewMoreHref: "/projects",
  },
  ar: {
    label: "مشاريعنا",
    heading: "تصاميم تتحوّل إلى واقع: أحدث مشاريعنا",
    description:
      "اكتشف أحدث مشاريعنا التي تجسّد الإبداع والحرفية والتنفيذ المتميّز.",
    sideText:
      "استكشف أحدث مشاريعنا في التصميم الداخلي، حيث يلتقي الإبداع بالوظيفة لتحويل الأفكار إلى مساحات جميلة وملهمة.",
    cardLabel: "مشروع",
    viewMoreLabel: "عرض المزيد",
    viewMoreHref: "/projects",
  },
};

// Fixed interface text that is not managed from the admin panel
export const PROJECT_UI_TEXT = {
  en: {
    loadError: "We couldn't load the projects. Please try again later.",
    noProjects: "No projects to show yet.",
    notFound: "This project could not be found.",
    backToProjects: "Back to all projects",
    showImage: (n: number) => `Show image ${n}`,
    projectType: "Project type",
  },
  ar: {
    loadError: "تعذّر تحميل المشاريع. يرجى المحاولة لاحقاً.",
    noProjects: "لا توجد مشاريع لعرضها حالياً.",
    notFound: "لم يتم العثور على هذا المشروع.",
    backToProjects: "العودة إلى جميع المشاريع",
    showImage: (n: number) => `عرض الصورة ${n}`,
    projectType: "نوع المشروع",
  },
};

// Section text for the current language, with the built-in text as a fallback
export const useProjectsSection = (lang: Lang): ProjectsSection => {
  const { data } = useGetProjectsSectionQuery(lang);
  return data ?? SECTION_FALLBACK[lang];
};

// Two-digit tile number: 0 -> "01"
export const tileNumber = (index: number) => String(index + 1).padStart(2, "0");

// Detail page link: /projects/<slug>/<id>
export const projectHref = (p: { slug: string; _id: string }) =>
  `/projects/${p.slug}/${p._id}`;
