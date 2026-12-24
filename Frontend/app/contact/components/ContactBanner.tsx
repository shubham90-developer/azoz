"use client";

import { useEffect, useState } from "react";
import BreadcrumbBanner from "../../components/BreadcrumbBanner";

const ContactBanner = () => {
  const [isArabic, setIsArabic] = useState(false);

  useEffect(() => {
    const updateLanguage = () => {
      setIsArabic(document.documentElement.lang.toLowerCase().startsWith("ar"));
    };

    updateLanguage();

    const observer = new MutationObserver(updateLanguage);

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["lang"],
    });

    return () => observer.disconnect();
  }, []);

  return (
    <BreadcrumbBanner
      eyebrow={isArabic ? "تواصل معنا" : "GET IN TOUCH"}
      title={isArabic ? "دعنا نناقش " : "Let's Discuss Your "}
      accent={isArabic ? "مشروعك القادم" : "Next Project"}
      breadcrumb={[
        {
          label: isArabic ? "الرئيسية" : "Home",
          href: "/",
        },
        {
          label: isArabic ? "اتصل بنا" : "Contact Us",
        },
      ]}
      image="/img/breadcrumb/1.png"
    />
  );
};

export default ContactBanner;
