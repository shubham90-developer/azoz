"use client";

import { useEffect, useState } from "react";
import BreadcrumbBanner from "../components/BreadcrumbBanner";
import PrivacyPolicy from "./components/PrivacyPolicy";

const PrivacyPolicyPage = () => {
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
        title={isArabic ? "خصوصيتك " : "Your Privacy "}
        accent={isArabic ? "تهمنا" : "Matters"}
        breadcrumb={[
          {
            label: isArabic ? "الرئيسية" : "Home",
            href: "/",
          },
          {
            label: isArabic ? "سياسة الخصوصية" : "Privacy Policy",
          },
        ]}
        image="/img/breadcrumb/1.png"
      />

      <PrivacyPolicy />
    </main>
  );
};

export default PrivacyPolicyPage;
