"use client";

import BreadcrumbBanner from "@/app/components/BreadcrumbBanner";
import { useLang } from "@/store/useLang";

const ClientsBreadcrumb = () => {
  const lang = useLang();
  const isArabic = lang === "ar";

  return (
    <BreadcrumbBanner
      eyebrow={
        isArabic
          ? "الثروانية للحلول الداخلية"
          : "ALTHARWANEYA INTERIOR SOLUTIONS"
      }
      title={isArabic ? "نحظى بثقة " : "Trusted by "}
      accent={isArabic ? "عملائنا" : "Our Clients"}
      breadcrumb={[
        {
          label: isArabic ? "الرئيسية" : "Home",
          href: "/",
        },
        {
          label: isArabic ? "عملاؤنا" : "Our Clients",
        },
      ]}
      image="/img/breadcrumb/1.png"
    />
  );
};

export default ClientsBreadcrumb;
