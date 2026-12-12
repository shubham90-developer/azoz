"use client";

import React from "react";
import { useGetHomeAboutQuery } from "@/store/homeAboutApi";
import { useLang } from "@/store/useLang";
import type { IconType } from "react-icons";
import {
  LuShieldCheck,
  LuLightbulb,
  LuHandHelping,
  LuHeart,
  LuFlame,
  LuAward,
  LuArrowLeftRight,
} from "react-icons/lu";

const icons: Record<string, IconType> = {
  award: LuAward,
  shield: LuShieldCheck,
  lightbulb: LuLightbulb,
  hand: LuHandHelping,
  heart: LuHeart,
  flame: LuFlame,
  arrows: LuArrowLeftRight,
};

const CoreValue = () => {
  const lang = useLang();
  const { data } = useGetHomeAboutQuery();
  const content = data?.values;
  if (!content) return null;

  return (
    <section className="w-full bg-slate-50 py-16 text-slate-800 sm:py-20">
      <div className="mx-auto max-w-screen-3xl px-4 sm:px-6 lg:px-10 2xl:px-25">
        <p className="flex items-center gap-3 text-xs font-semibold text-slate-800 sm:text-sm">
          <span className="h-0.5 w-8 rounded-full bg-red-400" />
          {content.badge[lang]}
        </p>

        <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
          {content.title[lang]}
        </h2>

        {/* Values grid */}
        <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-4">
          {content.items.map(({ title, text, icon }, i) => {
            const Icon = icons[icon] ?? LuAward;
            return (
              <div
                key={i}
                className="group border-b border-slate-200 py-10 last:border-b-0 sm:pe-8 lg:nth-[n+5]:border-b-0"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-800 shadow-sm ring-1 ring-slate-200 transition-colors duration-300 group-hover:bg-[#0a1f5c] group-hover:text-white">
                  <Icon
                    className="h-6 w-6"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                </span>

                <h3 className="mt-6 text-base font-medium text-slate-900">
                  {title[lang]}
                </h3>

                <p className="mt-3 max-w-[16rem] text-xs leading-relaxed text-slate-500">
                  {text[lang]}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default CoreValue;
