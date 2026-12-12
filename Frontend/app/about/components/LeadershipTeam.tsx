"use client";

import React from "react";
import { useGetHomeAboutQuery } from "@/store/homeAboutApi";
import { useLang } from "@/store/useLang";
import Image from "next/image";
import { FaLinkedinIn } from "react-icons/fa";
import { LuMail } from "react-icons/lu";

const LeadershipTeam = () => {
  const lang = useLang();
  const { data } = useGetHomeAboutQuery();
  const content = data?.team;
  if (!content) return null;

  return (
    <section className="w-full bg-white py-16 text-slate-800 sm:py-20">
      <div className="mx-auto max-w-screen-3xl px-4 sm:px-6 lg:px-10 2xl:px-25">
        {/* Header */}
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
          <div className="max-w-xl">
            <p className="flex items-center gap-3 text-xs font-semibold text-slate-800 sm:text-sm">
              <span className="h-0.5 w-8 rounded-full bg-red-400" />
              {content.badge[lang]}
            </p>

            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
              {content.title[lang]}
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-slate-600 lg:border-s lg:border-slate-300 lg:ps-10">
            {content.description[lang]}
          </p>
        </div>

        {/* Team grid */}
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {content.members.map((m) => (
            <article key={m.key} className="group">
              <div className="relative aspect-4/5 overflow-hidden rounded-2xl bg-slate-200">
                {m.photo?.url && (
                  <Image
                    src={m.photo.url}
                    alt={`${m.name[lang]}, ${m.role[lang]}`}
                    fill
                    unoptimized={m.photo.url.startsWith("http")}
                    sizes="(min-width: 1024px) 24vw, (min-width: 640px) 48vw, 100vw"
                    className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                )}

                {/* Gradient for text legibility */}
                <div className="absolute inset-0 bg-linear-to-t from-slate-900/85 via-slate-900/10 to-transparent" />

                {/* Social links: slide up on hover, always visible on touch */}
                <div className="absolute right-4 top-4 flex translate-y-0 flex-col gap-2 opacity-100 transition-all duration-300 md:-translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100">
                  {m.linkedin && (
                    <a
                      href={m.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${m.name[lang]} on LinkedIn`}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-800 transition-colors hover:bg-slate-800 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <FaLinkedinIn className="h-4 w-4" />
                    </a>
                  )}
                  {m.email && (
                    <a
                      href={`mailto:${m.email}`}
                      aria-label={`Email ${m.name[lang]}`}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-800 transition-colors hover:bg-slate-800 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <LuMail className="h-4 w-4" />
                    </a>
                  )}
                </div>

                {/* Name and role */}
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <span className="mb-3 block h-px w-6 bg-white/70 transition-all duration-300 group-hover:w-12" />
                  <h3 className="text-lg font-semibold leading-tight">
                    {m.name[lang]}
                  </h3>
                  <p className="mt-1 text-xs text-white/80">{m.role[lang]}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default LeadershipTeam;
