"use client";

import { useGetWhyChooseUsQuery } from "@/store/whyChooseUsApi";
import type { Localized } from "@/store/bannerApi";

import React from "react";
import {
  BsHeadset,
  BsClock,
  BsPatchCheck,
  BsShieldCheck,
} from "react-icons/bs";
import { useLang } from "@/store/useLang";

const ICONS = [BsShieldCheck, BsClock, BsPatchCheck, BsHeadset];

/* ---------- Section ---------- */

const WhyChooseUs = () => {
  const lang = useLang();
  const { data, isLoading, isError } = useGetWhyChooseUsQuery();
  const tr = (value?: Localized) =>
    value?.[lang] || value?.en || value?.ar || "";
  const isArabic = lang === "ar";
  if (!data) {
    return (
      <section className="mx-auto max-w-screen-2xl px-4 py-12">
        <p
          role={isError ? "alert" : "status"}
          className="py-6 text-center text-sm text-slate-500"
        >
          {isLoading
            ? lang === "ar"
              ? "جارٍ التحميل…"
              : "Loading content…"
            : isError
              ? lang === "ar"
                ? "تعذر تحميل المحتوى."
                : "Unable to load content."
              : lang === "ar"
                ? "لا توجد بيانات متاحة."
                : "No content available."}
        </p>
      </section>
    );
  }
  const t = {
    eyebrow: isArabic ? "لماذا تختارنا" : "Why Choose Us",
    title: tr(data.title),
    paragraphs: data.paragraphs.map(tr).filter(Boolean),
    features: data.features.map(tr).filter(Boolean),
  };

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 2xl:px-25">
      {/* Border + shadow only from sm up; none on mobile */}
      <div className="relative mx-auto max-w-screen-3xl overflow-hidden rounded-3xl bg-linear-to-r from-white via-white to-sky-50  ">
        {/* Image: fades toward bottom-left on mobile, toward the left on desktop (mirrored in Arabic) */}
        {data.image?.url && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={data.image.url}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="pointer-events-none absolute end-0 top-0 h-48 w-4/5 object-cover mask-[linear-gradient(to_bottom_left,#000_20%,transparent_55%)] rtl:mask-[linear-gradient(to_bottom_right,#000_20%,transparent_55%)] sm:w-3/5 lg:inset-y-0 lg:h-full lg:w-[42%] lg:mask-[linear-gradient(to_left,#000_50%,transparent)] lg:rtl:mask-[linear-gradient(to_right,#000_50%,transparent)]"
          />
        )}

        <div className="relative z-10 px-5 py-8 text-start sm:px-8 lg:max-w-[62%] lg:py-10">
          <p className="flex items-center gap-3 text-xs font-semibold text-slate-800 sm:text-sm">
            <span className="h-0.5 w-8 rounded-full bg-red-400" />
            {t.eyebrow}
          </p>

          <h2
            className={`mt-3 font-extrabold tracking-tight text-[#0a1f5c] ${
              isArabic
                ? "text-2xl sm:text-3xl"
                : "text-2xl tracking-tight sm:text-3xl"
            }`}
          >
            {t.title}
          </h2>

          <div className="mt-5 space-y-4 text-sm leading-7 text-slate-600">
            {t.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {t.features.map((label, i) => {
              const Icon = ICONS[i % ICONS.length];
              return (
                <li
                  key={i}
                  className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-blue-50/90 px-3 py-5 text-center transition-colors hover:bg-blue-100/70"
                >
                  <Icon className="h-7 w-7 text-blue-700" />
                  <span className="text-sm font-semibold leading-snug text-slate-800">
                    {label}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
