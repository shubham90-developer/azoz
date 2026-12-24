"use client";

import BreadcrumbBanner from "@/app/components/BreadcrumbBanner";
import { useLang } from "@/store/useLang";

const TEXT = {
  en: {
    eyebrow: "ALTHARWANEYA INTERIOR SOLUTIONS",
    title: "Solutions for every ",
    accent: "corner",
    home: "Home",
    current: "Our Services",
  },
  ar: {
    eyebrow: "الثروانية للحلول الداخلية",
    title: "حلول لكل",
    accent: "زاوية",
    home: "الرئيسية",
    current: "خدماتنا",
  },
};

export default function ServicesBreadcrumb() {
  const lang = useLang();
  const t = TEXT[lang];

  return (
    <BreadcrumbBanner
      eyebrow={t.eyebrow}
      title={t.title}
      accent={t.accent}
      breadcrumb={[{ label: t.home, href: "/" }, { label: t.current }]}
      image="/img/breadcrumb/1.png"
    />
  );
}
