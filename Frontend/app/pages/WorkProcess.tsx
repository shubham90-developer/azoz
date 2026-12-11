"use client";

import React from "react";
import type { IconType } from "react-icons";
import {
  BsCheckCircle,
  BsClipboardCheck,
  BsCompass,
  BsGear,
  BsLayers,
  BsLightbulb,
  BsPencil,
  BsPeople,
  BsRulers,
  BsSearch,
  BsTools,
  BsTruck,
} from "react-icons/bs";
import { useGetWorkProcessQuery } from "@/store/workProcessApi";
import type { WorkProcessIcon } from "@/store/workProcessApi";
import { useLang } from "@/store/useLang";

/* ---------- Icons: the key saved in the admin panel -> the icon drawn ---------- */
const ICONS: Record<WorkProcessIcon, IconType> = {
  compass: BsCompass,
  lightbulb: BsLightbulb,
  ruler: BsRulers,
  "clipboard-check": BsClipboardCheck,
  tools: BsTools,
  truck: BsTruck,
  "check-circle": BsCheckCircle,
  people: BsPeople,
  gear: BsGear,
  search: BsSearch,
  layers: BsLayers,
  pencil: BsPencil,
};

const outline = "text-transparent [-webkit-text-stroke:1.5px_#fbbf24]";

// Grid columns for the step cards. Full class names so Tailwind can see them.
const gridCols = (n: number) => {
  if (n <= 1) return "md:grid-cols-1";
  if (n === 2) return "md:grid-cols-2";
  if (n === 4) return "md:grid-cols-2 lg:grid-cols-4";
  return "md:grid-cols-3";
};

/* ---------- Component ---------- */
const WorkProcess = () => {
  const lang = useLang();
  const { data, isLoading, isError } = useGetWorkProcessQuery();

  if (isLoading) {
    // dark placeholder so the page does not jump while loading
    return (
      <section
        aria-busy="true"
        className="min-h-130 w-full animate-pulse bg-slate-800"
      />
    );
  }

  if (isError || !data || data.steps.length === 0) return null;

  const count = data.steps.length;
  // the dashed connector only makes sense when all cards sit in one row
  const showLine = count >= 2 && count <= 4;
  const lineBreakpoint = count === 4 ? "lg:block" : "md:block";

  return (
    <section className="relative w-full overflow-hidden bg-slate-800 py-16 sm:py-20 lg:py-24">
      {/* soft glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-0 h-80 w-80 rounded-full bg-red-400/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-red-400/10 blur-3xl"
      />

      {/* watermark */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-6 hidden -translate-x-1/2 select-none whitespace-nowrap text-[8rem] font-extrabold uppercase leading-none tracking-tight text-transparent opacity-[0.07] [-webkit-text-stroke:1.5px_#ffffff] lg:block xl:text-[10rem]"
      >
        {data.watermark[lang]}
      </span>

      <div className="relative mx-auto max-w-screen-3xl px-4 sm:px-6 lg:px-10 2xl:px-25">
        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-red-400 sm:text-sm">
            <span className="h-0.5 w-8 rounded-full bg-red-400" />
            {data.label[lang]}
            <span className="h-0.5 w-8 rounded-full bg-red-400" />
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl xl:text-5xl">
            {data.title[lang]}
          </h2>
          <p className="mt-4 leading-relaxed text-white/60">
            {data.description[lang]}
          </p>
        </div>

        {/* Steps */}
        <ol
          className={`relative mt-12 grid gap-6 sm:mt-16 ${gridCols(count)} lg:gap-8`}
        >
          {/* connector line (desktop) */}
          {showLine && (
            <div
              aria-hidden="true"
              className={`absolute top-13 hidden border-t border-dashed border-red-400/30 ${lineBreakpoint}`}
              style={{ left: `${50 / count}%`, right: `${50 / count}%` }}
            />
          )}

          {data.steps.map((s, i) => {
            const no = String(i + 1).padStart(2, "0");
            const Icon = ICONS[s.icon] ?? BsCompass;

            return (
              <li
                key={no}
                className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/3 p-6 backdrop-blur-sm transition duration-300 hover:-translate-y-2 hover:border-red-400/40 hover:bg-white/6 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-8"
              >
                {/* icon + number */}
                <div className="flex items-start justify-between">
                  <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-400 text-[#1f1f1f] shadow-lg shadow-red-400/20 transition-transform duration-300 group-hover:rotate-6 motion-reduce:transition-none">
                    <Icon className="h-6 w-6" />
                  </span>
                  <span
                    aria-hidden="true"
                    className={`${outline} text-6xl font-extrabold leading-none transition-all duration-300 group-hover:text-red-400/20 sm:text-7xl`}
                  >
                    {no}
                  </span>
                </div>

                <p className="mt-8 text-xs font-semibold uppercase tracking-widest text-red-400">
                  {data.stepLabel[lang]} {no}
                </p>
                <h3 className="mt-2 text-2xl font-bold tracking-tight text-white">
                  {s.title[lang]}
                </h3>
                <p className="mt-3 leading-relaxed text-white/60">
                  {s.text[lang]}
                </p>

                {/* animated bottom accent */}
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 start-0 h-1 w-0 bg-red-400 transition-all duration-500 group-hover:w-full motion-reduce:transition-none"
                />
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
};

export default WorkProcess;
