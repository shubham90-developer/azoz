"use client";

import React from "react";
import { ServiceIconGlyph } from "@/app/services/lib/serviceIcons";
import { useServiceDetail } from "@/app/services/lib/useServiceDetail";

const Benefits = () => {
  const { service } = useServiceDetail();
  const benefits = service?.benefits;

  if (!benefits?.items?.length) return null;

  return (
    <section className="relative overflow-hidden bg-white py-12 sm:py-16">
      <div
        aria-hidden
        className="pointer-events-none absolute -end-24 -top-24 h-80 w-80 rounded-full bg-sky-400/25 blur-3xl"
      />

      <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <h2 className="flex items-center gap-3 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
          <span className="h-7 w-1.5 rounded-full bg-red-400" />
          {benefits.heading}
        </h2>

        <ul className="mt-8 grid gap-5 sm:grid-cols-2">
          {benefits.items.map((item, i) => {
            return (
              <li
                key={item._id ?? i}
                className="group relative flex gap-4 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-900/10 sm:p-6"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 transition-colors duration-300 group-hover:bg-linear-to-br group-hover:from-sky-500 group-hover:to-blue-800 group-hover:text-white">
                  <ServiceIconGlyph name={item.icon} className="h-5 w-5" />
                </span>

                <div className="relative min-w-0">
                  <h3 className="font-semibold text-slate-900">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                    {item.text}
                  </p>
                </div>

                <span
                  aria-hidden
                  className="pointer-events-none absolute -end-1 -top-3 text-6xl font-black tabular-nums text-slate-100 transition-colors duration-300 group-hover:text-blue-100"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default Benefits;
