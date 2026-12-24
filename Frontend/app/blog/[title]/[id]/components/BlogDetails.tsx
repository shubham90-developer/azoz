"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { BsArrowRight } from "react-icons/bs";
import {
  FiArrowLeft,
  FiArrowUpRight,
  FiCalendar,
  FiClock,
} from "react-icons/fi";
import { LuQuote } from "react-icons/lu";
import { useLang } from "@/store/useLang";
import BreadcrumbBanner from "@/app/components/BreadcrumbBanner";
import {
  useGetInsightByIdQuery,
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
  toParagraphs,
} from "@/app/blog/components/insightUtils";

/* ---------- Static interface text (English / Arabic) ---------- */
const UI = {
  en: {
    otherBlogs: "Other blogs",
    viewAll: "View all",
    freeQuote: "Free quote",
    promoTitle: "A safer, smarter tomorrow together.",
    promoDescription: "Talk to our team for a free site visit and quote anywhere in the UAE.",
    quoteButton: "Get a Free Quote",
    back: "Back to all blogs",
    notFound: "This insight could not be found",
    notFoundDescription: "It may have been removed or is not published yet.",
    keepInTouch: "Keep In Touch",
    tags: "Tags:",
    writtenBy: "Written by",
    bannerEyebrow: "NEWS, IDEAS & INSPIRATION",
    bannerTitle: "Insights & ",
    bannerAccent: "Articles",
    home: "Home",
    insights: "Insights",
    articleDetails: "Article Details",
  },
  ar: {
    otherBlogs: "مقالات أخرى",
    viewAll: "عرض الكل",
    freeQuote: "عرض سعر مجاني",
    promoTitle: "معًا نحو مستقبل أكثر أمانًا وذكاءً.",
    promoDescription: "تواصل مع فريقنا للحصول على زيارة ميدانية وعرض سعر مجاني في أي مكان في الإمارات.",
    quoteButton: "احصل على عرض سعر مجاني",
    back: "العودة إلى جميع المقالات",
    notFound: "تعذر العثور على هذا المقال",
    notFoundDescription: "ربما تمت إزالته أو لم يُنشر بعد.",
    keepInTouch: "ابقَ على تواصل",
    tags: "الوسوم:",
    writtenBy: "بقلم",
    bannerEyebrow: "أخبار وأفكار وإلهام",
    bannerTitle: "رؤى و",
    bannerAccent: "مقالات",
    home: "الرئيسية",
    insights: "الرؤى والمقالات",
    articleDetails: "تفاصيل المقال",
  },
} satisfies Record<Lang, Record<string, string>>;

/* ---------- Sidebar ---------- */

const Sidebar = ({
  currentId,
  recent,
  lang,
}: {
  currentId: string;
  recent: InsightRecord[];
  lang: Lang;
}) => {
  const t = UI[lang];
  const others = recent.filter((b) => b._id !== currentId).slice(0, 4);
  const [first, ...rest] = others;

  return (
    <aside className="flex flex-col gap-6 lg:sticky lg:top-28 lg:self-start">
      {/* Other blogs */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-lg font-bold text-[#0a1f5c]">{t.otherBlogs}</h2>
          <Link
            href="/blog"
            className="text-xs font-semibold uppercase tracking-widest text-[#0b3fc7] hover:underline"
          >
            {t.viewAll}
          </Link>
        </div>

        {/* Featured one */}
        {first && (
          <Link
            href={insightHref(pickText(first.title, lang), first._id)}
            className="group relative mt-4 block aspect-16/10 overflow-hidden rounded-2xl bg-slate-800"
          >
            <Image
              src={pickImage(first.coverImage, lang)?.url ?? FALLBACK_IMAGE}
              alt={pickText(first.title, lang)}
              fill
              sizes="380px"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-linear-to-t from-slate-950/85 via-slate-900/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
              <div>
                <p className="text-xs text-slate-300">
                  {formatDate(first.publishedAt, lang)}
                </p>
                <h3 className="mt-1 line-clamp-2 text-base font-semibold leading-snug text-white">
                  {pickText(first.title, lang)}
                </h3>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-400 text-slate-900 transition-transform duration-300 group-hover:rotate-45">
                <FiArrowUpRight size={16} className="rtl:-scale-x-100" />
              </span>
            </div>
          </Link>
        )}

        {/* The rest */}
        <ul className="mt-3 divide-y divide-slate-100">
          {rest.map((b) => {
            const title = pickText(b.title, lang);
            return (
              <li key={b._id}>
                <Link
                  href={insightHref(title, b._id)}
                  className="group flex items-center gap-4 py-4"
                >
                  <span className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-200">
                    <Image
                      src={pickImage(b.coverImage, lang)?.url ?? FALLBACK_IMAGE}
                      alt=""
                      fill
                      sizes="80px"
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 text-sm font-semibold leading-snug text-slate-800 transition-colors group-hover:text-[#0b3fc7]">
                      {title}
                    </span>
                    <span className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
                      <FiCalendar size={12} />
                      {formatDate(b.publishedAt, lang)}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Banner with image */}
      <div className="group relative flex min-h-80 items-end overflow-hidden rounded-3xl bg-slate-800">
        <Image
          src="/img/breadcrumb/1.png"
          alt=""
          fill
          sizes="380px"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-linear-to-t from-slate-950/95 via-slate-900/60 to-slate-900/20" />

        <div className="relative p-7">
          <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-white backdrop-blur">
            {t.freeQuote}
          </span>
          <h3 className="mt-4 text-2xl font-extrabold leading-tight text-white">
            {t.promoTitle}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            {t.promoDescription}
          </p>
          <Link
            href="/contact"
            className="inline-flex items-center mt-5 text-white justify-center gap-3 rounded-full border border-white/30 px-6 py-3 text-sm font-semibold transition-colors hover:bg-white hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {t.quoteButton}
            <BsArrowRight aria-hidden="true" className="rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </aside>
  );
};

/* ---------- Page ---------- */

const BackLink = ({ lang }: { lang: Lang }) => (
  <div className="mt-8">
    <Link
      href="/blog"
      className="group inline-flex items-center gap-2 rounded-full bg-slate-800 py-3 ps-5 pe-6 text-sm font-semibold text-white transition-colors hover:bg-[#0b3fc7]"
    >
      <FiArrowLeft
        size={16}
        className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1"
      />
      {UI[lang].back}
    </Link>
  </div>
);

const BlogDetails = () => {
  const lang = useLang();
  const t = UI[lang];
  const dir = lang === "ar" ? "rtl" : "ltr";
  const params = useParams<{ id: string }>();
  const id = typeof params?.id === "string" ? params.id : "";

  const { data: fields } = useGetInsightFieldsQuery();
  const {
    data: post,
    isLoading,
    isError,
  } = useGetInsightByIdQuery(id, { skip: !id });
  const { data: recent } = useGetInsightsQuery({
    limit: 6,
    sortBy: "publishedAt",
    sortOrder: "desc",
  });

  if (isLoading) {
    return (
      <section lang={lang} dir={dir} className="bg-slate-50 py-16">
        <div className="mx-auto max-w-screen-3xl animate-pulse px-5 lg:px-10 2xl:px-25">
          <div className="h-10 w-2/3 rounded bg-slate-200" />
          <div className="mt-10 aspect-video rounded-4xl bg-slate-200" />
        </div>
      </section>
    );
  }

  if (isError || !post) {
    return (
      <section lang={lang} dir={dir} className="bg-slate-50 py-16">
        <div className="mx-auto max-w-screen-3xl px-5 text-center lg:px-10 2xl:px-25">
          <h1 className="text-2xl font-extrabold text-[#0a1f5c]">
            {t.notFound}
          </h1>
          <p className="mt-3 text-slate-600">
            {t.notFoundDescription}
          </p>
          <div className="flex justify-center">
            <BackLink lang={lang} />
          </div>
        </div>
      </section>
    );
  }

  const title = pickText(post.title, lang);
  const summary = pickText(post.summary, lang);
  const author = pickText(post.author, lang);
  const authorRole = pickText(post.authorRole, lang);
  const authorBio = pickText(post.authorBio, lang);
  const quote = pickText(post.quote, lang);
  const quoteBy = pickText(post.quoteBy, lang);
  const paragraphs = toParagraphs(pickText(post.body, lang));
  const date = formatDate(post.publishedAt, lang);
  const readTime = readTimeLabel(post.readTimeMinutes, lang);
  const cover = pickImage(post.coverImage, lang)?.url ?? FALLBACK_IMAGE;
  const category = post.category
    ? optionLabel(fields, "category", post.category, lang)
    : "";
  const tags = (post.tags ?? []).map((t) =>
    optionLabel(fields, "tags", t, lang),
  );

  return (
    <section lang={lang} dir={dir} className="relative overflow-hidden bg-slate-50 pb-16 pt-10 sm:pb-24 sm:pt-14">
      {/* soft background glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full bg-blue-200/40 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 top-112 h-80 w-80 rounded-full bg-red-200/30 blur-3xl"
      />

      <div className="relative mx-auto max-w-screen-3xl px-5 lg:px-10 2xl:px-25">
        {/* Header */}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="flex items-center gap-3 text-sm font-semibold text-slate-900">
              <span className="h-0.5 w-10 rounded-full bg-red-500" />
              {category || t.keepInTouch}
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-4xl lg:text-5xl">
              {title}
            </h1>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4 text-sm text-slate-500">
            {author && (
              <span className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-linear-to-br from-[#0b3fc7] to-sky-500 text-base font-bold text-white">
                  {author[0]}
                </span>
                <span className="leading-tight">
                  <span className="block font-semibold text-slate-900">
                    {author}
                  </span>
                  {authorRole && (
                    <span className="block text-xs">{authorRole}</span>
                  )}
                </span>
              </span>
            )}
            {date && (
              <span className="flex items-center gap-2">
                <FiCalendar size={16} className="text-[#0b3fc7]" />
                {date}
              </span>
            )}
            {readTime && (
              <span className="flex items-center gap-2">
                <FiClock size={16} className="text-[#0b3fc7]" />
                {readTime}
              </span>
            )}
          </div>
        </div>

        {/* Cover image */}
        <div className="relative mt-10 aspect-video overflow-hidden rounded-4xl bg-slate-200 shadow-2xl shadow-slate-900/10 lg:aspect-21/9">
          <Image
            src={cover}
            alt={title}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </div>

        {/* Content + sidebar */}
        <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_380px]">
          {/* Article */}
          <article className="min-w-0 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
            {/* Lead paragraph */}
            {summary && (
              <p className="text-lg font-medium leading-8 text-slate-800 sm:text-xl sm:leading-9">
                {summary}
              </p>
            )}

            {/* Pull quote */}
            {quote && (
              <blockquote className="relative my-10 overflow-hidden rounded-3xl bg-linear-to-br from-slate-800 to-slate-900 p-8 text-white sm:p-10">
                <div
                  aria-hidden
                  className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-red-400/25 blur-3xl"
                />
                <LuQuote
                  aria-hidden
                  className="absolute right-6 top-6 h-20 w-20 text-white/5"
                />
                <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-red-400 text-slate-900">
                  <LuQuote className="h-5 w-5" />
                </span>
                <p className="relative mt-6 text-xl font-semibold leading-relaxed sm:text-2xl">
                  {quote}
                </p>
                {quoteBy && (
                  <footer className="relative mt-6 flex items-center gap-3 text-sm">
                    <span className="h-0.5 w-8 rounded-full bg-red-400" />
                    <span className="font-semibold text-slate-200">
                      {quoteBy}
                    </span>
                  </footer>
                )}
              </blockquote>
            )}

            {/* Body */}
            {paragraphs.length > 0 && (
              <div className="space-y-6 text-base leading-8 text-slate-600 sm:text-lg">
                {paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            )}

            {/* Tags */}
            {tags.length > 0 && (
              <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-8">
                <span className="me-2 text-sm font-semibold text-slate-900">
                  {t.tags}
                </span>
                {tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-full bg-slate-100 px-4 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}

            {/* Author box */}
            {author && (
              <div className="mt-8 flex flex-col gap-5 rounded-2xl bg-slate-50 p-6 sm:flex-row sm:items-center">
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-[#0b3fc7] to-sky-500 text-2xl font-bold text-white">
                  {author[0]}
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                    {t.writtenBy}
                  </p>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {author}
                  </p>
                  {authorBio && (
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      {authorBio}
                    </p>
                  )}
                </div>
              </div>
            )}

            <BackLink lang={lang} />
          </article>

          {/* Sidebar */}
          <Sidebar currentId={post._id} recent={recent?.items ?? []} lang={lang} />
        </div>
      </div>
    </section>
  );
};

// Reused by the server page so metadata can remain exported there.
export const BlogDetailsBanner = () => {
  const lang = useLang();
  const t = UI[lang];

  return (
    <BreadcrumbBanner
      eyebrow={t.bannerEyebrow}
      title={t.bannerTitle}
      accent={t.bannerAccent}
      breadcrumb={[
        { label: t.home, href: "/" },
        { label: t.insights, href: "/blog" },
        { label: t.articleDetails },
      ]}
      image="/img/breadcrumb/1.png"
    />
  );
};

export default BlogDetails;
