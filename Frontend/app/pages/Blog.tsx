"use client";

import Image from "next/image";
import Link from "next/link";
import { FiArrowRight, FiArrowUpRight } from "react-icons/fi";
import { useLang } from "@/store/useLang";
import {
  useGetInsightFieldsQuery,
  useGetInsightsQuery,
  type InsightRecord,
  type Lang,
} from "@/store/insightsApi";
import {
  FALLBACK_IMAGE,
  formatDate,
  insightHref,
  optionLabel,
  pickImage,
  pickText,
  readTimeLabel,
} from "../blog/components/insightUtils";

const UI = {
  en: {
    eyebrow: "Keep In Touch",
    title: "Latest Updates From Our Team",
    subtitle:
      "The latest news, updates and milestones from across the company.",
    viewAll: "View All Insights",
    error: "We could not load the latest insights right now.",
    empty: "No insights have been published yet.",
  },
  ar: {
    eyebrow: "ابقَ على تواصل",
    title: "آخر الأخبار من فريقنا",
    subtitle: "أحدث الأخبار والتحديثات والإنجازات من مختلف أنحاء الشركة.",
    viewAll: "عرض كل المقالات",
    error: "تعذر تحميل أحدث المقالات حاليا.",
    empty: "لم يتم نشر أي مقالات بعد.",
  },
} satisfies Record<Lang, Record<string, string>>;

/* ---------- Card pieces ---------- */

const FeaturedCard = ({
  item,
  lang,
  category,
}: {
  item: InsightRecord;
  lang: Lang;
  category: string;
}) => {
  const title = pickText(item.title, lang);
  const summary = pickText(item.summary, lang);
  const image = pickImage(item.coverImage, lang)?.url ?? FALLBACK_IMAGE;
  const date = formatDate(item.publishedAt, lang);
  const readTime = readTimeLabel(item.readTimeMinutes, lang);

  return (
    <Link
      href={insightHref(title, item._id)}
      className="group relative flex min-h-105 overflow-hidden rounded-3xl bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-800 focus-visible:ring-offset-2 lg:min-h-full"
    >
      <Image
        src={image}
        alt={title}
        fill
        sizes="(min-width: 1024px) 50vw, 100vw"
        className="object-cover transition-transform duration-700 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-linear-to-t from-slate-900/95 via-slate-900/40 to-transparent" />

      <div className="relative mt-auto w-full p-6 text-start text-white sm:p-8">
        {category && (
          <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] backdrop-blur-sm">
            {category}
          </span>
        )}
        <h3 className="mt-4 max-w-lg text-xl font-bold leading-snug sm:text-2xl">
          {title}
        </h3>
        {summary && (
          <p className="mt-3 max-w-md text-sm leading-relaxed text-white/80">
            {summary}
          </p>
        )}
        <div className="mt-6 flex items-center justify-between">
          <span className="text-xs text-white/70">
            {date}
            {date && readTime && <span className="mx-2">&middot;</span>}
            {readTime}
          </span>
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/70 transition-colors group-hover:bg-white group-hover:text-slate-800">
            <FiArrowUpRight size={18} className="rtl:-scale-x-100" />
          </span>
        </div>
      </div>
    </Link>
  );
};

/* ---------- Section ---------- */

const Blog = () => {
  const lang = useLang();
  const t = UI[lang];
  const { data: fields } = useGetInsightFieldsQuery();
  const { data, isError } = useGetInsightsQuery({
    limit: 4,
    sortBy: "publishedAt",
    sortOrder: "desc",
  });

  const items = data?.items ?? [];
  // The first featured insight is the big card; the list shows the next three
  const featured = items.find((i) => i.featured) ?? items[0];
  const posts = items.filter((i) => i._id !== featured?._id).slice(0, 3);

  return (
    <section className="w-full bg-slate-50 py-16 text-slate-800 sm:py-20">
      <div className="mx-auto max-w-screen-3xl px-4 sm:px-6 lg:px-10 2xl:px-25">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="flex items-center gap-3 text-xs font-semibold sm:text-sm">
              <span className="h-0.5 w-8 rounded-full bg-red-400" />
              {t.eyebrow}
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
              {t.title}
            </h2>
            <p className="mt-3 text-sm text-slate-500">{t.subtitle}</p>
          </div>

          <Link
            href="/blog"
            className="group inline-flex w-fit items-center gap-3 rounded-full bg-slate-800 px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-white transition-colors hover:bg-red-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-800 focus-visible:ring-offset-2"
          >
            {t.viewAll}
            <FiArrowRight className="transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
          </Link>
        </div>

        {isError && (
          <p className="mt-10 rounded-2xl bg-red-50 p-6 text-sm text-red-700">
            {t.error}
          </p>
        )}

        {!isError && items.length === 0 && data && (
          <p className="mt-10 rounded-2xl bg-white p-6 text-sm text-slate-600 ring-1 ring-slate-200">
            {t.empty}
          </p>
        )}

        {featured && (
          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            <FeaturedCard
              item={featured}
              lang={lang}
              category={
                featured.category
                  ? optionLabel(fields, "category", featured.category, lang)
                  : ""
              }
            />

            {/* Numbered list */}
            <ul className="flex flex-col divide-y divide-slate-200 overflow-hidden rounded-3xl border border-slate-200 bg-white">
              {posts.map((post, i) => {
                const title = pickText(post.title, lang);
                const summary = pickText(post.summary, lang);
                const image = pickImage(post.coverImage, lang)?.url;
                const category = post.category
                  ? optionLabel(fields, "category", post.category, lang)
                  : "";
                const date = formatDate(post.publishedAt, lang);

                return (
                  <li key={post._id} className="flex-1">
                    <Link
                      href={insightHref(title, post._id)}
                      className="group flex h-full items-start gap-5 p-5 text-start transition-colors hover:bg-slate-50 focus:outline-none focus-visible:bg-slate-50 sm:p-6"
                    >
                      <span className="text-2xl font-extrabold text-slate-200 transition-colors group-hover:text-red-400">
                        {String(i + 1).padStart(2, "0")}
                      </span>

                      <div className="min-w-0 flex-1">
                        {category && (
                          <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-red-500">
                            {category}
                          </span>
                        )}
                        <h3 className="mt-2 text-base font-bold leading-snug text-slate-900">
                          {title}
                        </h3>
                        {summary && (
                          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-500">
                            {summary}
                          </p>
                        )}
                        {date && (
                          <span className="mt-3 block text-[11px] text-slate-400">
                            {date}
                          </span>
                        )}
                      </div>

                      {image ? (
                        <div className="relative hidden h-20 w-24 shrink-0 overflow-hidden rounded-xl sm:block">
                          <Image
                            src={image}
                            alt={title}
                            fill
                            sizes="96px"
                            className="object-cover"
                          />
                        </div>
                      ) : (
                        <FiArrowUpRight
                          size={20}
                          className="mt-1 shrink-0 text-slate-400 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-slate-800 rtl:-scale-x-100"
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
};

export default Blog;
