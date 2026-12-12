"use client";

import BreadcrumbBanner from "../../components/BreadcrumbBanner";
import { useGetHomeAboutQuery } from "@/store/homeAboutApi";
import { useLang } from "@/store/useLang";

const AboutBanner = () => {
  const lang = useLang();
  const { data, isLoading } = useGetHomeAboutQuery();
  const b = data?.breadcrumb;

  if (isLoading)
    return <div className="min-h-80 animate-pulse bg-slate-900 md:min-h-105" />;
  if (!b) return null;

  return (
    <BreadcrumbBanner
      eyebrow={b.eyebrow[lang]}
      title={b.title[lang]}
      accent={b.accent[lang]}
      breadcrumb={[
        { label: b.homeLabel[lang], href: "/" },
        { label: b.currentLabel[lang] },
      ]}
      image={b.image?.url || undefined}
    />
  );
};

export default AboutBanner;
