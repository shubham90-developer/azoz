"use client";

import { useGetTermsAndConditionsQuery } from "@/store/termsAndConditionsApi";
import type { Localized } from "@/store/bannerApi";
import { useLang } from "@/store/useLang";

import React from "react";

const TermsConditions = () => {
  const lang = useLang();
  const { data, isLoading, isError } = useGetTermsAndConditionsQuery();
  const tr = (value?: Localized) =>
    value?.[lang] || value?.en || value?.ar || "";
  const sections = (data?.sections ?? []).map((section) => ({
    id: section.id,
    title: tr(section.title),
    text: tr(section.text),
  }));
  const lastUpdated =
    data?.lastUpdated && Number.isFinite(Date.parse(data.lastUpdated))
      ? new Date(data.lastUpdated).toLocaleDateString(
          lang === "ar" ? "ar-AE" : "en-US",
          { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" },
        )
      : "";
  return (
    <div className="min-h-screen bg-white text-slate-600 antialiased">
      <main className="mx-auto max-w-5xl px-6">
        {/* Hero */}
        <section className="border-b border-slate-100 pb-12 pt-16 sm:pt-24">
          {lastUpdated && (
            <p className="flex items-center gap-3 text-sm font-medium text-slate-500">
              <span className="h-0.5 w-8 rounded-full bg-red-500" />
              {lang === "ar" ? "آخر تحديث" : "Last updated"} {lastUpdated}
            </p>
          )}
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-5xl">
            {lang === "ar" ? "الشروط والأحكام" : "Terms & Conditions"}
          </h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate-500">
            {tr(data?.description)}
          </p>
        </section>

        <div className="grid gap-12 py-12 md:grid-cols-[210px_1fr]">
          {/* Side menu */}
          <nav className="hidden md:block">
            <div className="sticky top-8 flex flex-col gap-1 border-l border-slate-200">
              {sections.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className="-ml-px border-l-2 border-transparent px-4 py-2 text-sm text-slate-500 transition hover:border-red-500 hover:text-[#0a1f5c]"
                >
                  {s.title}
                </a>
              ))}
            </div>
          </nav>

          {/* Content */}
          <div className="space-y-5">
            {!sections.length && (
              <p
                role={isError ? "alert" : "status"}
                className="py-6 text-center text-sm text-slate-500"
              >
                {isLoading
                  ? lang === "ar"
                    ? "جارٍ التحميل…"
                    : "Loading policy…"
                  : isError
                    ? lang === "ar"
                      ? "تعذر تحميل المحتوى."
                      : "Unable to load policy."
                    : lang === "ar"
                      ? "لا توجد بيانات متاحة."
                      : "Content is not available yet."}
              </p>
            )}
            {sections.map((s) => (
              <section
                key={s.id}
                id={s.id}
                className="scroll-mt-8 rounded-2xl border border-slate-200 p-7 transition hover:border-slate-300 hover:shadow-lg hover:shadow-slate-100 sm:p-8"
              >
                <h2 className="text-xl font-semibold text-[#0a1f5c]">
                  {s.title}
                </h2>
                <p className="mt-3 whitespace-pre-line leading-relaxed">
                  {s.text}
                </p>
              </section>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default TermsConditions;
