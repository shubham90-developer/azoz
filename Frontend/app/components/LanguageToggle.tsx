"use client";

import React, { useEffect, useSyncExternalStore } from "react";

type Lang = "en" | "ar";

const STORAGE_KEY = "lang";

const LANGUAGES: { code: Lang; label: string; name: string }[] = [
  { code: "en", label: "EN", name: "English" },
  { code: "ar", label: "العربية", name: "Arabic" },
];

// Sets the page language and text direction
const applyLang = (lang: Lang) => {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
};

// Keeps every toggle on the page in sync with <html lang>
const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"],
  });
  return () => observer.disconnect();
};

const getSnapshot = (): Lang =>
  document.documentElement.lang === "ar" ? "ar" : "en";

const getServerSnapshot = (): Lang => "en";

const LanguageToggle = () => {
  const lang = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  // Restore the saved choice after the page loads
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "en" || saved === "ar") applyLang(saved);
    } catch {
      // storage can be blocked by the browser
    }
  }, []);

  const changeLang = (next: Lang) => {
    applyLang(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // the toggle still works without storage
    }
  };

  return (
    <div
      role="group"
      aria-label="Select language"
      dir="ltr"
      className="inline-flex shrink-0 items-center rounded-full border border-[#1d3fbb]/30 bg-white p-0.5"
    >
      {LANGUAGES.map(({ code, label, name }) => (
        <button
          key={code}
          type="button"
          lang={code}
          title={name}
          aria-pressed={lang === code}
          onClick={() => changeLang(code)}
          className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold leading-5 transition-colors focus-visible:outline-2 focus-visible:outline-[#1d3fbb] ${
            lang === code
              ? "bg-red-600 text-white"
              : "text-[#1d3fbb] hover:bg-blue-50"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
};

export default LanguageToggle;
