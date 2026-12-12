"use client";

import Image from "next/image";
import Link from "next/link";
import React from "react";
import { BsArrowUpRight } from "react-icons/bs";
import BreadcrumbBanner from "@/app/components/BreadcrumbBanner";
import { useLang } from "@/store/useLang";
import type { Lang } from "@/store/insightsApi";
import {
  useGetInsightFieldsQuery,
  useGetInsightsQuery,
} from "@/store/insightsApi";
import {
  FALLBACK_IMAGE,
  formatDate,
  insightHref,
  optionLabel,
  pickImage,
  pickText,
  readTimeLabel,
} from "./insightUtils";

const PAGE_SIZE = 12;

/* ---------- UI text (the content itself comes from the API) ---------- */

const UI = {
  en: {
    eyebrow: "More from our team",
    title: "All insights",
    loadError:
      "We could not load the insights right now. Please try again later.",
    empty: "No insights have been published yet.",
  },
  ar: {
    eyebrow: "المزيد من فريقنا",
    title: "جميع المقالات",
    loadError: "تعذر تحميل المقالات حاليا. يرجى المحاولة لاحقا.",
    empty: "لم يتم نشر أي مقالات بعد.",
  },
} satisfies Record<Lang, Record<string, string>>;

/* ---------- Small pieces ---------- */

// The arrow points up-right in English and up-left in Arabic
const ArrowCircle = ({ light = false }: { light?: boolean }) => (
  <span
    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-transform duration-300 group-hover:rotate-45 rtl:group-hover:-rotate-45 motion-reduce:transition-none ${
      light ? "border-white/60 text-white" : "border-slate-800 text-slate-900"
    }`}
  >
    <BsArrowUpRight className="h-3.5 w-3.5 rtl:-scale-x-100" />
  </span>
);

const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2";

const SkeletonCard = () => (
  <div className="flex animate-pulse flex-col overflow-hidden rounded-3xl bg-white p-2 ring-1 ring-slate-200">
    <div className="aspect-16/10 rounded-2xl bg-slate-200" />
    <div className="flex flex-col gap-3 p-4">
      <div className="h-5 w-3/4 rounded bg-slate-200" />
      <div className="h-4 w-full rounded bg-slate-100" />
      <div className="h-4 w-1/2 rounded bg-slate-100" />
    </div>
  </div>
);

/* ---------- Page ---------- */

const Blog = () => {
  const lang = useLang();
  const t = UI[lang];
  const { data: fields } = useGetInsightFieldsQuery();
  const { data, isLoading, isError } = useGetInsightsQuery({
    limit: PAGE_SIZE,
    sortBy: "publishedAt",
    sortOrder: "desc",
  });

  const items = data?.items ?? [];

  return (
    <section
      id="all-posts"
      className="bg-linear-to-b from-white to-slate-50 px-4 pb-20 pt-4 sm:px-8"
    >
      <div className="mx-auto max-w-screen-3xl px-4 sm:px-6 lg:px-10 2xl:px-25">
        <p className="flex items-center gap-3 text-sm font-semibold text-slate-900">
          <span className="h-0.5 w-10 rounded-full bg-red-500" />
          {t.eyebrow}
        </p>
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
          {t.title}
        </h2>

        {isLoading && (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {isError && (
          <p className="mt-8 rounded-2xl bg-red-50 p-6 text-sm text-red-700">
            {t.loadError}
          </p>
        )}

        {!isLoading && !isError && items.length === 0 && (
          <p className="mt-8 rounded-2xl bg-white p-6 text-sm text-slate-600 ring-1 ring-slate-200">
            {t.empty}
          </p>
        )}

        {items.length > 0 && (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              const title = pickText(item.title, lang);
              const summary = pickText(item.summary, lang);
              const category = item.category
                ? optionLabel(fields, "category", item.category, lang)
                : "";
              const image =
                pickImage(item.coverImage, lang)?.url ?? FALLBACK_IMAGE;
              const date = formatDate(item.publishedAt, lang);
              const readTime = readTimeLabel(item.readTimeMinutes, lang);

              return (
                <Link
                  key={item._id}
                  href={insightHref(title, item._id)}
                  className={`group flex flex-col overflow-hidden rounded-3xl bg-white p-2 shadow-sm ring-1 ring-slate-200 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:ring-[#0a1f5c]/20 motion-reduce:transition-none ${focusRing}`}
                >
                  <div className="relative aspect-16/10 overflow-hidden rounded-2xl bg-slate-200">
                    <Image
                      src={image}
                      alt={title}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none"
                    />
                    {category && (
                      <span className="absolute start-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-800 backdrop-blur">
                        {category}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-4 text-start">
                    <h3 className="text-lg font-semibold leading-snug text-slate-900">
                      {title}
                    </h3>
                    {summary && (
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {summary}
                      </p>
                    )}
                    <div className="mt-auto flex items-center justify-between pt-5">
                      <p className="text-xs text-slate-500">
                        {date}
                        {date && readTime && (
                          <span className="mx-2">&middot;</span>
                        )}
                        {readTime}
                      </p>
                      <ArrowCircle />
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

/* ---------- Banner (switches language with the site toggle) ---------- */

const BANNER = {
  en: {
    eyebrow: "NEWS, IDEAS & INSPIRATION",
    title: "Explore Our ",
    accent: "Insights",
    home: "Home",
  },
  ar: {
    eyebrow: "أخبار وأفكار وإلهام",
    title: "استكشف ",
    accent: "المقالات",
    home: "الرئيسية",
  },
} satisfies Record<Lang, Record<string, string>>;

export const BlogBanner = () => {
  const t = BANNER[useLang()];
  return (
    <BreadcrumbBanner
      eyebrow={t.eyebrow}
      title={t.title}
      accent={t.accent}
      breadcrumb={[{ label: t.home, href: "/" }, { label: t.accent }]}
      image="/img/breadcrumb/1.png"
    />
  );
};

export default Blog;
