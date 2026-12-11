"use client";

import Link from "next/link";
import { BsArrowUpRight } from "react-icons/bs";
import { LuPhone } from "react-icons/lu";
import { useServiceDetail } from "@/app/services/lib/useServiceDetail";
import { telHref, uiText } from "@/app/services/lib/uiText";

const ServicesDetails = () => {
  const { service, lang, isLoading, isError, notFound } = useServiceDetail();
  const t = uiText(lang);

  if (isLoading) {
    return (
      <section aria-busy="true" className="bg-white">
        <div className="mx-auto grid max-w-screen-3xl gap-16 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1.05fr_1fr] lg:px-10 2xl:px-25">
          <div className="space-y-4">
            <div className="h-4 w-48 animate-pulse rounded bg-slate-200" />
            <div className="h-10 w-full animate-pulse rounded bg-slate-200" />
            <div className="h-24 w-full animate-pulse rounded bg-slate-100" />
          </div>
          <div className="mx-auto aspect-4/5 w-full max-w-md animate-pulse rounded-t-[14rem] bg-slate-200" />
        </div>
      </section>
    );
  }

  // Only this section shows the message; the other sections simply hide.
  if (notFound || (isError && !service) || !service) {
    return (
      <section className="bg-white px-4 py-24 text-center">
        <p role="alert" className="text-lg text-slate-600">
          {notFound ? t.notFound : t.loadError}
        </p>
        <Link
          href="/services"
          className="mt-6 inline-flex h-11 items-center rounded-full bg-[#0a1f5c] px-6 text-sm font-semibold text-white transition hover:bg-[#0d2a7a]"
        >
          {t.backToServices}
        </Link>
      </section>
    );
  }

  const { hero } = service;
  const heroImage = service.heroImage?.[0]?.url;

  return (
    <section className="relative overflow-hidden bg-white">
      {/* dotted grid + glows */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage: "radial-gradient(#cbd5e1 1px, transparent 1px)",
            backgroundSize: "26px 26px",
            maskImage:
              "radial-gradient(ellipse at 70% 30%, black 0%, transparent 65%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at 70% 30%, black 0%, transparent 65%)",
          }}
        />
        <div className="absolute -start-32 -top-32 h-96 w-96 rounded-full bg-blue-200/50 blur-3xl" />
        <div className="absolute -end-24 top-1/4 h-96 w-96 rounded-full bg-indigo-200/50 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-screen-3xl px-4 py-16 sm:px-6 sm:py-24 lg:px-10 2xl:px-25">
        <div className="grid items-center gap-16 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
          {/* ───── content ───── */}
          <div>
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-slate-800 sm:text-sm">
              <span className="h-0.5 w-8 rounded-full bg-red-400" />
              {hero.eyebrow}
            </p>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-4xl">
              {hero.heading}
            </h1>

            <p className="mt-6 text-lg leading-relaxed text-slate-600">
              {hero.paragraph}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                href={hero.contactButtonHref || "/contact"}
                className="group inline-flex h-12 items-center gap-3 rounded-full bg-[#0a1f5c] pe-2 ps-7 text-sm font-semibold text-white shadow-lg shadow-blue-900/25 outline-none transition hover:bg-[#0d2a7a] focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
              >
                {hero.contactButtonLabel}
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-red-400 text-[#0a1f5c] transition-transform group-hover:rotate-45 motion-reduce:transition-none rtl:-scale-x-100">
                  <BsArrowUpRight className="h-4 w-4" />
                </span>
              </Link>

              {hero.phone && (
                <a
                  href={telHref(hero.phone)}
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-slate-300 bg-white px-7 text-sm font-semibold text-slate-700 outline-none transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                >
                  <LuPhone className="h-4 w-4" />
                  {/* phone numbers always read left-to-right */}
                  <span dir="ltr">{hero.phone}</span>
                </a>
              )}
            </div>
          </div>

          {/* ───── image ───── */}
          <div className="relative mx-auto w-full max-w-xs sm:max-w-sm lg:max-w-md">
            <div
              aria-hidden
              className="absolute -end-8 -top-8 h-44 w-44 animate-spin rounded-full border-2 border-dashed border-red-400/70 motion-reduce:animate-none"
              style={{ animationDuration: "30s" }}
            />
            <div
              aria-hidden
              className="absolute -bottom-4 -start-4 h-full w-full rounded-b-4xl rounded-t-[14rem] border-2 border-blue-200"
            />

            <div className="relative aspect-4/5 overflow-hidden rounded-b-4xl rounded-t-[14rem] bg-linear-to-br from-sky-600 to-blue-800 shadow-2xl shadow-blue-900/25">
              {heroImage && (
                <div
                  role="img"
                  aria-label={hero.heading}
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: `url("${heroImage}")` }}
                />
              )}
              <div className="absolute inset-0 bg-linear-to-t from-slate-950/60 via-transparent to-transparent" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServicesDetails;
