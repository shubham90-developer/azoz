"use client";

import { useEffect, useState } from "react";
import BreadcrumbBanner from "../components/BreadcrumbBanner";
import TermsConditions from "./components/TermsConditions";

const TermsConditionsPage = () => {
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
    <main dir={isArabic ? "rtl" : "ltr"}>
      <BreadcrumbBanner
        eyebrow={isArabic ? "المعلومات القانونية" : "LEGAL INFORMATION"}
        title={isArabic ? "الشروط " : "Terms & "}
        accent={isArabic ? "والأحكام" : "Conditions"}
        breadcrumb={[
          {
            label: isArabic ? "الرئيسية" : "Home",
            href: "/",
          },
          {
            label: isArabic ? "الشروط والأحكام" : "Terms & Conditions",
          },
        ]}
        image="/img/breadcrumb/1.png"
      />

      <TermsConditions />
    </main>
  );
};

export default TermsConditionsPage;
