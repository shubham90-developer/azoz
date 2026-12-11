"use client";

import Image from "next/image";
import Link from "next/link";
import { FiArrowRight, FiArrowUpRight } from "react-icons/fi";
import { useGetProjectsQuery } from "@/store/projectsAPi";
import type { ProjectListItem } from "@/store/projectsAPi";
import { useLang } from "@/store/useLang";
import {
  PROJECT_UI_TEXT,
  projectHref,
  tileNumber,
  useProjectsSection,
} from "../lib/projectsText";

// "Large tile" projects (set in the admin panel) take 2x2 cells
const FEATURED_CLASS = "sm:col-span-2 lg:col-span-2 lg:row-span-2";

const ProjectTile = ({
  project,
  index,
  cardLabel,
}: {
  project: ProjectListItem;
  index: number;
  cardLabel: string;
}) => {
  const big = project.isFeatured;
  const image = project.cardImage?.[0]?.url;

  return (
    <Link
      href={projectHref(project)}
      className={`group relative isolate block overflow-hidden rounded-3xl bg-linear-to-br from-slate-700 to-[#0a1f5c] shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-900/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0b3fc7] focus-visible:ring-offset-2 ${
        big ? FEATURED_CLASS : ""
      }`}
    >
      {image && (
        <Image
          src={image}
          alt={project.title}
          fill
          sizes={
            big
              ? "(min-width: 1024px) 50vw, 100vw"
              : "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          }
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
        />
      )}

      {/* overlays */}
      <div className="absolute inset-0 bg-linear-to-t from-slate-950/85 via-slate-900/20 to-transparent" />
      <div className="absolute inset-0 bg-[#0a1f5c]/0 transition-colors duration-500 group-hover:bg-[#0a1f5c]/30" />

      {/* number badge */}
      <span className="absolute start-4 top-4 flex h-10 items-center rounded-full border border-white/30 bg-white/15 px-4 text-xs font-semibold tracking-widest text-white backdrop-blur-md">
        {tileNumber(index)}
      </span>

      {/* arrow button (top corner, shows on hover) */}
      <span className="absolute end-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-800 opacity-0 shadow-lg transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 sm:-translate-y-2">
        <FiArrowUpRight size={18} className="rtl:-scale-x-100" />
      </span>

      {/* glass caption */}
      <div className="absolute inset-x-3 bottom-3 sm:inset-x-4 sm:bottom-4">
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/20 bg-white/10 p-3 backdrop-blur-md transition-colors duration-300 group-hover:bg-white/20 sm:p-4">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-red-300">
              {cardLabel}
            </p>
            <h3
              className={`mt-1 font-semibold leading-snug text-white ${
                big ? "text-base sm:text-lg" : "line-clamp-2 text-sm"
              }`}
            >
              {project.title}
            </h3>
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-black transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
            <FiArrowRight size={16} className="rtl:-scale-x-100" />
          </span>
        </div>
      </div>
    </Link>
  );
};

const GRID =
  "mt-12 grid auto-rows-70 grid-cols-1 gap-4 sm:mt-16 sm:grid-cols-2 sm:gap-5 lg:auto-rows-62.5 lg:grid-cols-4 xl:auto-rows-72.5";

const Projects = () => {
  const lang = useLang();
  const t = PROJECT_UI_TEXT[lang];
  const section = useProjectsSection(lang);
  const { data: projects, isLoading, isError } = useGetProjectsQuery({ lang });

  return (
    <section className="relative w-full overflow-hidden bg-slate-50 py-16 text-slate-800 sm:py-24">
      {/* soft background glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -end-24 top-0 h-96 w-96 rounded-full bg-blue-200/40 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -start-24 bottom-0 h-80 w-80 rounded-full bg-red-200/30 blur-3xl"
      />

      <div className="relative mx-auto max-w-screen-3xl px-5 lg:px-10 2xl:px-25">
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
          </div>
        </div>

        {/* Bento grid */}
        {isLoading ? (
          <div aria-busy="true" className={GRID}>
            {Array.from({ length: 6 }, (_, i) => (
              <div
                key={i}
                className={`animate-pulse rounded-3xl bg-slate-200 ${
                  i === 0 ? FEATURED_CLASS : ""
                }`}
              />
            ))}
          </div>
        ) : isError && !projects ? (
          <p role="alert" className="mt-12 text-center text-slate-500">
            {t.loadError}
          </p>
        ) : !projects?.length ? (
          <p className="mt-12 text-center text-slate-500">{t.noProjects}</p>
        ) : (
          <div className={GRID}>
            {projects.map((project, i) => (
              <ProjectTile
                key={project._id}
                project={project}
                index={i}
                cardLabel={section.cardLabel}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default Projects;
