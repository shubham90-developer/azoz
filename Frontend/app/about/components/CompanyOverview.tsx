"use client";

import React from "react";
import { useGetHomeAboutQuery } from "@/store/homeAboutApi";
import { useLang } from "@/store/useLang";

const CompanyOverview = () => {
  const lang = useLang();
  const { data } = useGetHomeAboutQuery();
  const content = data?.overview;
  if (!content) return null;

  return (
    <section className="w-full bg-slate-50 py-16 text-slate-800 sm:py-20">
      <div className="mx-auto max-w-screen-3xl px-4 sm:px-6 lg:px-10 2xl:px-25">
        {/* Header */}
        <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
          <div className="max-w-xl">
            <p className="flex items-center gap-3 text-xs font-semibold text-slate-800 sm:text-sm">
              <span className="h-0.5 w-8 rounded-full bg-red-400" />
              {content.badge[lang]}
            </p>

            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
              {content.title[lang]}
            </h2>
          </div>

          <div className="lg:w-[28%] lg:border-s lg:border-slate-300 lg:ps-10">
            <p className="text-xs leading-relaxed text-slate-500">
              {content.description[lang]}
            </p>
          </div>
        </div>

        {/* Cards */}
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {content.cards.map((card, i) => (
            <article
              key={i}
              className={`group rounded-xl border border-slate-200 p-8 transition-colors duration-300 hover:bg-slate-100 ${
                i === 0 ? "bg-slate-100" : "bg-white"
              }`}
            >
              <span className="block text-5xl font-light text-slate-300 transition-colors group-hover:text-slate-400">
                {String(i + 1).padStart(2, "0")}
              </span>

              <span className="mt-6 block h-px w-8 bg-slate-300 transition-all duration-300 group-hover:w-12 group-hover:bg-slate-800" />

              <h3 className="mt-6 text-xl font-medium text-slate-900">
                {card.title[lang]}
              </h3>

              <p className="mt-5 text-xs leading-relaxed text-slate-500">
                {card.text[lang]}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CompanyOverview;
