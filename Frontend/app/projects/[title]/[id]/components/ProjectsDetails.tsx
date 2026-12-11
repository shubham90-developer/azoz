"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { BsArrowRight } from "react-icons/bs";
import { FiArrowRight, FiCheck } from "react-icons/fi";
import { useGetProjectByIdQuery } from "@/store/projectsAPi";
import type {
  ProjectDetail,
  ProjectMedia,
  ProjectTab,
} from "@/store/projectsAPi";
import { useLang } from "@/store/useLang";
import { PROJECT_UI_TEXT, projectHref } from "@/app/projects/lib/projectsText";

// Used when the quote banner has no background image in the admin panel
const DEFAULT_CTA_IMAGE = "/img/breadcrumb/1.png";

type UiText = (typeof PROJECT_UI_TEXT)["en"];

/* ---------- Images ---------- */

const Gallery = ({
  images,
  alt,
  t,
}: {
  images: ProjectMedia[];
  alt: string;
  t: UiText;
}) => {
  const [current, setCurrent] = useState(0);
  const main = images[current] ?? images[0];

  if (!main) {
    // no images uploaded for this tab yet
    return (
      <div className="aspect-video rounded-3xl bg-linear-to-br from-slate-300 to-slate-400" />
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative aspect-video overflow-hidden rounded-3xl bg-slate-200">
        <Image
          src={main.url}
          alt={`${alt} ${current + 1}`}
          fill
          priority
          sizes="(min-width: 1024px) 66vw, 100vw"
          className="object-cover"
        />
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-5 gap-3">
          {images.map((img, i) => (
            <button
              key={`${img.url}-${i}`}
              type="button"
              aria-label={t.showImage(i + 1)}
              aria-pressed={i === current}
              onClick={() => setCurrent(i)}
              className={`relative aspect-4/3 overflow-hidden rounded-xl bg-slate-200 ring-offset-2 transition ${
                i === current
                  ? "ring-2 ring-[#0b3fc7]"
                  : "opacity-70 hover:opacity-100"
              }`}
            >
              <Image
                src={img.url}
                alt=""
                fill
                sizes="150px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

/* ---------- Details ---------- */

const Block = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <div>
    <h3 className="text-lg font-bold text-[#0a1f5c]">{title}</h3>
    <div className="mt-3">{children}</div>
  </div>
);

const Details = ({
  tab,
  labels,
}: {
  tab: ProjectTab;
  labels: ProjectDetail["labels"];
}) => (
  <div className="space-y-8 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
    {tab.overview.length > 0 && (
      <Block title={labels.overview}>
        <div className="space-y-3 text-sm leading-relaxed text-slate-600">
          {tab.overview.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </Block>
    )}

    {tab.features.length > 0 && (
      <Block title={labels.features}>
        <ul className="grid gap-3 sm:grid-cols-2">
          {tab.features.map((f, i) => (
            <li
              key={`${f}-${i}`}
              className="flex items-center gap-3 text-sm text-slate-700"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0b3fc7]/10 text-[#0b3fc7]">
                <FiCheck size={14} />
              </span>
              {f}
            </li>
          ))}
        </ul>
      </Block>
    )}

    {tab.specs.length > 0 && (
      <Block title={labels.specs}>
        <dl className="overflow-hidden rounded-2xl border border-slate-200 text-sm">
          {tab.specs.map((s, i) => (
            <div
              key={`${s.label}-${i}`}
              className="flex justify-between gap-4 px-5 py-3 even:bg-slate-50"
            >
              <dt className="text-slate-500">{s.label}</dt>
              <dd className="text-end font-semibold text-slate-900">
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
      </Block>
    )}

    {tab.applications.length > 0 && (
      <Block title={labels.applications}>
        <div className="flex flex-wrap gap-2">
          {tab.applications.map((a, i) => (
            <span
              key={`${a}-${i}`}
              className="rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-xs font-semibold text-slate-700"
            >
              {a}
            </span>
          ))}
        </div>
      </Block>
    )}
  </div>
);

/* ---------- Sidebar ---------- */

const Sidebar = ({ project }: { project: ProjectDetail }) => {
  const { related, cta, labels } = project;
  const ctaImage = project.ctaImage?.[0]?.url || DEFAULT_CTA_IMAGE;

  return (
    <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
      {/* Other projects */}
      {related.length > 0 && (
        <div className="rounded-3xl border border-slate-200 bg-white p-5">
          <h3 className="text-lg font-bold text-[#0a1f5c]">
            {labels.otherProjects}
          </h3>
          <ul className="mt-4 space-y-2">
            {related.map((p) => {
              const thumb = p.cardImage?.[0]?.url;
              return (
                <li key={p._id}>
                  <Link
                    href={projectHref(p)}
                    className="group flex items-center gap-3 rounded-2xl p-2 transition-colors hover:bg-slate-50"
                  >
                    <span className="relative h-14 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-200">
                      {thumb && (
                        <Image
                          src={thumb}
                          alt=""
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      )}
                    </span>
                    <span className="flex-1 text-sm font-semibold leading-snug text-slate-800 group-hover:text-[#0b3fc7]">
                      {p.title}
                    </span>
                    <FiArrowRight
                      size={16}
                      className="shrink-0 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-[#0b3fc7] rtl:-scale-x-100 rtl:group-hover:-translate-x-1"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Quote banner */}
      <div className="group relative flex min-h-80 items-end overflow-hidden rounded-3xl bg-slate-800">
        <Image
          src={ctaImage}
          alt=""
          fill
          sizes="380px"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-linear-to-t from-slate-950/95 via-slate-900/60 to-slate-900/20" />

        <div className="relative p-7">
          <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-white backdrop-blur">
            {cta.badge}
          </span>
          <h3 className="mt-4 text-2xl font-extrabold leading-tight text-white">
            {cta.heading}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            {cta.text}
          </p>
          <Link
            href={cta.buttonHref || "/contact"}
            className="mt-5 inline-flex items-center justify-center gap-3 rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {cta.buttonLabel}
            <BsArrowRight aria-hidden="true" className="rtl:-scale-x-100" />
          </Link>
        </div>
      </div>
    </aside>
  );
};

/* ---------- States ---------- */

const Shell = ({ children }: { children: React.ReactNode }) => (
  <section className="bg-slate-50 py-12 sm:py-16">
    <div className="mx-auto max-w-screen-3xl px-5 lg:px-10 2xl:px-25">
      {children}
    </div>
  </section>
);

const Loading = () => (
  <Shell>
    <div aria-busy="true">
      <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
      <div className="mt-4 h-10 w-2/3 max-w-xl animate-pulse rounded bg-slate-200" />
      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_340px] xl:grid-cols-[1fr_380px]">
        <div className="aspect-video animate-pulse rounded-3xl bg-slate-200" />
        <div className="h-80 animate-pulse rounded-3xl bg-slate-200" />
      </div>
    </div>
  </Shell>
);

/* ---------- Page ---------- */

const ProjectsDetails = () => {
  const params = useParams<{ id: string }>();
  const id = typeof params?.id === "string" ? params.id : "";
  const lang = useLang();
  const t = PROJECT_UI_TEXT[lang];

  // `data` keeps the previous language on screen while the new one loads
  const {
    data: project,
    isLoading,
    error,
  } = useGetProjectByIdQuery({ id, lang }, { skip: !id });

  const [active, setActive] = useState(0);

  if (isLoading) return <Loading />;

  if (!project) {
    const status = (error as { status?: unknown } | undefined)?.status;
    const notFound = !id || status === 404 || status === 400;
    return (
      <Shell>
        <div className="py-12 text-center">
          <p role="alert" className="text-lg text-slate-600">
            {notFound ? t.notFound : t.loadError}
          </p>
          <Link
            href="/projects"
            className="mt-6 inline-flex h-11 items-center rounded-full bg-[#0a1f5c] px-6 text-sm font-semibold text-white transition hover:bg-[#0d2a7a]"
          >
            {t.backToProjects}
          </Link>
        </div>
      </Shell>
    );
  }

  const tabs = project.tabs ?? [];
  const tab = tabs[Math.min(active, tabs.length - 1)];

  return (
    <Shell>
      {/* Header: project name + type */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-slate-800">
            <span className="h-0.5 w-8 rounded-full bg-red-500" />
            {project.labels.eyebrow}
          </p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-5xl">
            {project.title}
          </h1>
        </div>

        {/* only show the switch when there is more than one tab */}
        {tabs.length > 1 && (
          <div
            role="tablist"
            aria-label={t.projectType}
            className="inline-flex w-fit flex-wrap rounded-full border border-slate-200 bg-white p-1 shadow-sm"
          >
            {tabs.map((item, i) => (
              <button
                key={item._id ?? i}
                role="tab"
                type="button"
                aria-selected={item === tab}
                onClick={() => setActive(i)}
                className={`rounded-full px-6 py-2.5 text-sm font-semibold transition-colors ${
                  item === tab
                    ? "bg-slate-800 text-white"
                    : "text-slate-600 hover:text-[#0b3fc7]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main + sidebar */}
      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_340px] xl:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-8">
          {tab && (
            <>
              {/* key resets the selected image when the tab changes */}
              <Gallery
                key={`${tab._id}-${lang}`}
                images={tab.images ?? []}
                alt={`${project.title} ${tab.label}`}
                t={t}
              />
              <Details tab={tab} labels={project.labels} />
            </>
          )}
        </div>

        <Sidebar project={project} />
      </div>
    </Shell>
  );
};

export default ProjectsDetails;
