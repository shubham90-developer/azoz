"use client";

import Image from "next/image";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import { BsArrowUpRight } from "react-icons/bs";
import { useGetProjectsQuery } from "@/store/projectsAPi";
import { useLang } from "@/store/useLang";
import {
  projectHref,
  tileNumber,
  useProjectsSection,
} from "../projects/lib/projectsText";

// How many projects the home page shows (the admin picks which ones)
const HOME_LIMIT = 6;

const btnBase =
  "group inline-flex h-12 items-center gap-3 rounded-full ps-7 pe-2 text-sm font-semibold outline-none transition focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2";

const btnPrimary = `${btnBase} bg-[#0a1f5c] text-white hover:bg-[#0d2a7a] mt-3`;

const btnIcon =
  "flex h-8 w-8 items-center justify-center rounded-full bg-red-400 text-[#0a1f5c] transition-transform group-hover:rotate-45 motion-reduce:transition-none rtl:-scale-x-100";

const GRID =
  "mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6";

const OurProjects = () => {
  const lang = useLang();
  const section = useProjectsSection(lang);
  const {
    data: projects = [],
    isLoading,
    isError,
  } = useGetProjectsQuery({ lang, home: true, limit: HOME_LIMIT });

  // Nothing to show (API down or no project marked for the home page)
  if (!isLoading && (isError || projects.length === 0)) return null;

  return (
    <section className="w-full bg-slate-50 py-16 text-slate-800 sm:py-20">
      <div className="mx-auto max-w-screen-3xl px-5 lg:gap-12 lg:px-10 2xl:px-25">
        {/* Header */}
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
          <div className="max-w-xl">
            <p className="flex items-center gap-3 text-xs font-semibold text-slate-800 sm:text-sm">
              <span className="h-0.5 w-8 rounded-full bg-red-500" />
              {section.label}
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
              {section.heading}
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-slate-600">
              {section.description}
            </p>
          </div>

          <div className="lg:w-[34%] lg:border-s lg:border-slate-300 lg:ps-10">
            <p className="text-sm leading-relaxed text-slate-600">
              {section.sideText}
            </p>
            <Link
              href={section.viewMoreHref || "/projects"}
              className={btnPrimary}
            >
              {section.viewMoreLabel}
              <span className={btnIcon}>
                <BsArrowUpRight className="h-4 w-4" />
              </span>
            </Link>
          </div>
        </div>

        {/* Grid */}
        {isLoading ? (
          <div aria-busy="true" className={GRID}>
            {Array.from({ length: HOME_LIMIT }, (_, i) => (
              <div
                key={i}
                className="aspect-7/8 animate-pulse rounded-2xl bg-slate-200"
              />
            ))}
          </div>
        ) : (
          <div className={GRID}>
            {projects.map((project, i) => {
              const image = project.cardImage?.[0]?.url;
              return (
                <Link
                  key={project._id}
                  href={projectHref(project)}
                  className="group relative block aspect-7/8 overflow-hidden rounded-2xl bg-linear-to-br from-slate-700 to-[#0a1f5c] focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-800 focus-visible:ring-offset-2"
                >
                  {image && (
                    <Image
                      src={image}
                      alt={project.title}
                      fill
                      sizes="(min-width: 1280px) 16vw, (min-width: 768px) 32vw, (min-width: 640px) 48vw, 100vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-linear-to-t from-slate-900/90 via-slate-900/20 to-transparent" />

                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <div className="flex items-center gap-2 text-[10px] font-semibold text-white">
                      <span>{tileNumber(i)}</span>
                      <span className="h-px w-6 bg-white/70" />
                    </div>
                    <div className="mt-2 flex items-end justify-between gap-3">
                      <h3 className="text-sm font-semibold leading-snug text-white">
                        {project.title}
                      </h3>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/80 text-white transition-colors group-hover:bg-white group-hover:text-slate-800">
                        <FiArrowRight size={16} className="rtl:-scale-x-100" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default OurProjects;
