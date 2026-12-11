"use client";

import { useSyncExternalStore } from "react";
import type { Lang } from "./bannerApi";

// Same source of truth as LanguageToggle: the <html lang> attribute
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

// Re-renders the component whenever the visitor switches language
export const useLang = (): Lang =>
  useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
