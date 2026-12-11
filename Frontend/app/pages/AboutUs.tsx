"use client";

import Image from "next/image";
import Link from "next/link";
import { BsArrowUpRight } from "react-icons/bs";
import {
  useGetHomeAboutQuery,
  type HomeAbout,
  type Localized,
} from "@/store/homeAboutApi";
import { useLang } from "@/store/useLang";

type Lang = "en" | "ar";

// Text for the active language, falling back to English if the Arabic is empty
const pick = (value: Localized, lang: Lang): string => value[lang] || value.en;

const btnBase =
  "group inline-flex h-12 items-center gap-3 rounded-full ps-7 pe-2 text-sm font-semibold outline-none transition focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2";

const btnPrimary = `${btnBase} bg-[#0a1f5c] text-white hover:bg-[#0d2a7a]`;

const btnIcon =
  "flex h-8 w-8 items-center justify-center rounded-full bg-red-400 text-[#0a1f5c] transition-transform group-hover:rotate-45 motion-reduce:transition-none";

const isRemote = (url: string) => /^https?:\/\//.test(url);

// Picture slot: the uploaded picture, or a plain block while no picture is set
const Picture = ({
  url,
  alt,
  lang,
}: {
  url: string;
  alt: Localized;
  lang: Lang;
}) =>
  url ? (
    <Image
      src={url}
      alt={pick(alt, lang)}
      fill
      unoptimized={isRemote(url)}
      sizes="(min-width: 1024px) 28vw, 48vw"
      className="object-cover"
    />
  ) : (
    <div
      className="absolute inset-0 bg-slate-200"
      aria-label={pick(alt, lang)}
      role="img"
    />
  );

/* ---------- loading skeleton (same layout as the content) ---------- */

const AboutSkeleton = () => (
  <section
    aria-busy="true"
    aria-label="Loading"
    className="w-full overflow-hidden py-8 sm:py-12 lg:py-16"
  >
    <div className="mx-auto grid max-w-screen-3xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:px-10 2xl:px-25">
      {/* images */}
      <div className="relative w-full pb-10 sm:pb-14">
        <div className="relative grid grid-cols-2 gap-3 sm:gap-5 lg:gap-6">
          <div className="aspect-3/4 animate-pulse rounded-t-full rounded-b-3xl bg-slate-200" />
          <div className="mt-10 aspect-3/4 animate-pulse rounded-t-3xl rounded-b-full bg-slate-200 sm:mt-14 lg:mt-20" />
        </div>
      </div>

      {/* text */}
      <div className="rounded-3xl bg-slate-50 p-6 ring-1 ring-slate-900/5 sm:p-8 lg:p-10">
        <div className="h-3 w-24 animate-pulse rounded bg-slate-200" />
        <div className="mt-4 h-8 w-4/5 animate-pulse rounded bg-slate-200" />
        <div className="mt-6 space-y-3">
          <div className="h-3 w-full animate-pulse rounded bg-slate-200" />
          <div className="h-3 w-11/12 animate-pulse rounded bg-slate-200" />
          <div className="h-3 w-9/12 animate-pulse rounded bg-slate-200" />
        </div>
        <div className="mt-8 flex flex-wrap gap-2">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-7 w-28 animate-pulse rounded-full bg-slate-200"
            />
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <div className="h-12 w-44 animate-pulse rounded-full bg-slate-200" />
          <div className="h-12 w-44 animate-pulse rounded-full bg-slate-200" />
        </div>
      </div>
    </div>
  </section>
);

/* ---------- content ---------- */

const AboutContent = ({ content }: { content: HomeAbout }) => {
  const lang = useLang(); // follows the EN / العربية toggle
  const [firstImage, secondImage] = content.images;

  return (
    <section className="w-full overflow-hidden py-8 sm:py-12 lg:py-16">
      <div className="mx-auto grid max-w-screen-3xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:px-10 2xl:px-25">
        {/* Image side: two staggered arch images + circle badge */}
        <div className="relative w-full pb-10 sm:pb-14">
          {/* decorative circle */}
          <span
            aria-hidden="true"
            className="absolute -start-4 top-1/2 h-44 w-44 -translate-y-1/2 rounded-full bg-red-400/80 blur-sm sm:h-64 sm:w-64"
          />
          {/* decorative dots */}
          <span
            aria-hidden="true"
            className="absolute -end-1 -top-3 h-24 w-24 bg-[radial-gradient(#0b3fc7_1.5px,transparent_1.5px)] bg-size-[12px_12px] opacity-40"
          />

          <div className="relative grid grid-cols-2 gap-3 sm:gap-5 lg:gap-6">
            {/* image 1: higher */}
            <div className="relative aspect-3/4 overflow-hidden rounded-t-full rounded-b-3xl shadow-xl shadow-slate-900/10">
              <Picture
                url={firstImage.image.url}
                alt={firstImage.alt}
                lang={lang}
              />
            </div>

            {/* image 2: pushed down for the staggered look */}
            <div className="relative mt-10 aspect-3/4 overflow-hidden rounded-t-3xl rounded-b-full shadow-xl shadow-slate-900/10 sm:mt-14 lg:mt-20">
              <Picture
                url={secondImage.image.url}
                alt={secondImage.alt}
                lang={lang}
              />
            </div>
          </div>

          {/* circle badge: centred between the two images */}
          <div className="absolute left-1/2 top-[46%] flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-4 border-white bg-[#0a1f5c] px-2 text-center text-white shadow-xl sm:h-32 sm:w-32 sm:border-8 lg:h-36 lg:w-36">
            <span className="text-2xl font-extrabold leading-none text-red-400 sm:text-4xl">
              <bdi>{pick(content.experience.value, lang)}</bdi>
            </span>
            <span className="mt-1 text-[10px] font-medium leading-tight sm:text-xs">
              {pick(content.experience.label, lang)}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="flex flex-col justify-between rounded-3xl bg-linear-to-br from-blue-50 via-white to-white p-6 ring-1 ring-slate-900/5 sm:p-8 lg:p-10">
          <div>
            <p className="flex items-center gap-3 text-xs font-semibold text-slate-800 sm:text-sm">
              <span className="h-0.5 w-8 rounded-full bg-red-400" />
              {pick(content.badge, lang)}
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
              {pick(content.title, lang)}
            </h2>

            {content.paragraphs.map((p, i) => (
              <p key={i} className="mt-4 leading-relaxed text-slate-600">
                {pick(p, lang)}
              </p>
            ))}
          </div>

          <div className="mt-8">
            <ul className="flex flex-wrap gap-2">
              {content.chips.map((c, i) => (
                <li
                  key={i}
                  className="rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-blue-700 ring-1 ring-blue-100"
                >
                  {pick(c, lang)}
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={content.primaryButton.href} className={btnPrimary}>
                {pick(content.primaryButton.label, lang)}
                <span className={btnIcon}>
                  <BsArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
                </span>
              </Link>
              <Link href={content.secondaryButton.href} className={btnPrimary}>
                {pick(content.secondaryButton.label, lang)}
                <span className={btnIcon}>
                  <BsArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// Skeleton while loading. Renders nothing if the request fails.
const AboutUs = () => {
  const { data, isError } = useGetHomeAboutQuery();

  if (data && data.images?.length === 2) return <AboutContent content={data} />;
  if (isError) return null;
  return <AboutSkeleton />;
};

export default AboutUs;
