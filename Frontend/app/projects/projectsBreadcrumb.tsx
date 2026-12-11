"use client";

import BreadcrumbBanner from "@/app/components/BreadcrumbBanner";
import type { Crumb } from "@/app/components/BreadcrumbBanner";
import { useLang } from "@/store/useLang";

// Top banner text for the Projects pages, in both languages
const TEXT = {
  en: {
    eyebrow: "ALTHARWANEYA INTERIOR SOLUTIONS",
    title: "Our Latest ",
    accent: "Projects",
    home: "Home",
    projects: "Our Projects",
    details: "Project Details",
  },
  ar: {
    eyebrow: "الثروانية للحلول الداخلية",
    title: "أحدث ",
    accent: "مشاريعنا",
    home: "الرئيسية",
    projects: "مشاريعنا",
    details: "تفاصيل المشروع",
  },
};

type Props = {
  /** "list" for /projects, "detail" for /projects/<slug>/<id> */
  page?: "list" | "detail";
};

const ProjectsBreadcrumb = ({ page = "list" }: Props) => {
  const lang = useLang();
  const t = TEXT[lang];

  const breadcrumb: Crumb[] =
    page === "detail"
      ? [
          { label: t.home, href: "/" },
          { label: t.projects, href: "/projects" },
          { label: t.details },
        ]
      : [{ label: t.home, href: "/" }, { label: t.projects }];

  return (
    <BreadcrumbBanner
      eyebrow={t.eyebrow}
      title={t.title}
      accent={t.accent}
      breadcrumb={breadcrumb}
      image="/img/breadcrumb/1.png"
    />
  );
};

export default ProjectsBreadcrumb;
