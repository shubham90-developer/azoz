"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useGetServicesQuery } from "@/store/servicesApi";
import { useLang } from "@/store/useLang";

/* ---------- Fixed section text (not managed from the admin panel) ---------- */
const TEXT = {
  en: {
    label: "Our Services",
    title: "Solutions for every corner",
    intro:
      "We provide innovative interior design solutions that transform every corner into a beautiful, functional, and comfortable space.",
    side: "Our innovative space management solutions are designed for every corner, helping businesses maximize functionality, flexibility, and efficiency. From operable walls and movable partitions to acoustic systems, we create adaptable environments that enhance productivity and optimize available space.",
    prev: "Previous services",
    next: "Next services",
    goTo: (n: number) => `Go to slide ${n}`,
  },
  ar: {
    label: "خدماتنا",
    title: "حلول لكل زاوية",
    intro:
      "نقدّم حلولاً مبتكرة للتصميم الداخلي تحوّل كل زاوية إلى مساحة جميلة وعملية ومريحة.",
    side: "صُمّمت حلولنا المبتكرة لإدارة المساحات لكل زاوية، لمساعدة الشركات على تحقيق أقصى قدر من الأداء والمرونة والكفاءة. من الجدران المتحركة والقواطع المتنقلة إلى الأنظمة الصوتية، نصنع بيئات قابلة للتكيّف تعزّز الإنتاجية وتستغل المساحة المتاحة على أفضل وجه.",
    prev: "الخدمات السابقة",
    next: "الخدمات التالية",
    goTo: (n: number) => `الانتقال إلى الشريحة ${n}`,
  },
};

const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

// rtl:-scale-x-100 mirrors the arrows when the page is in Arabic
const ArrowRight = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg
    {...iconProps}
    strokeWidth="1.8"
    className={`${className} rtl:-scale-x-100`}
  >
    <path d="M5 12h14" />
    <path d="m13 6 6 6-6 6" />
  </svg>
);

const ChevronLeft = () => (
  <svg {...iconProps} strokeWidth="2" className="h-4 w-4 rtl:-scale-x-100">
    <path d="m15 6-6 6 6 6" />
  </svg>
);

const ChevronRight = () => (
  <svg {...iconProps} strokeWidth="2" className="h-4 w-4 rtl:-scale-x-100">
    <path d="m9 6 6 6-6 6" />
  </svg>
);

const navButtonClass =
  "flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-800 shadow-md transition-colors hover:bg-slate-800 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-800 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-40";

const cardWidth =
  "w-[72%] shrink-0 snap-start sm:w-[calc((100%-24px)/2)] md:w-[calc((100%-48px)/3)] lg:w-[calc((100%-72px)/4)] xl:w-[calc((100%-120px)/6)]";

const Services = () => {
  const lang = useLang();
  const t = TEXT[lang];
  const { data: services = [], isLoading, isError } = useGetServicesQuery(lang);
  const count = services.length;

  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [pageCount, setPageCount] = useState(1);

  // In Arabic the track scrolls the other way (scrollLeft goes 0 -> negative)
  const isRtl = () =>
    trackRef.current
      ? getComputedStyle(trackRef.current).direction === "rtl"
      : false;

  // Width of one card + the gap between cards
  const getStep = useCallback(() => {
    const track = trackRef.current;
    const first = track?.firstElementChild as HTMLElement | null;
    if (!track || !first) return 0;
    const gap = parseFloat(getComputedStyle(track).columnGap || "0") || 0;
    return first.offsetWidth + gap;
  }, []);

  // Recalculate dot count + active dot from the real scroll state
  const update = useCallback(() => {
    const track = trackRef.current;
    const step = getStep();
    if (!track || !step) return;

    const items = track.children.length;
    const gap = step - (track.firstElementChild as HTMLElement).offsetWidth;
    const visible = Math.max(1, Math.round((track.clientWidth + gap) / step));
    const pages = Math.max(1, items - visible + 1);
    setPageCount(pages);

    const scrolled = Math.abs(track.scrollLeft);
    const maxScroll = track.scrollWidth - track.clientWidth;
    if (maxScroll > 0 && scrolled >= maxScroll - 4) {
      setActive(pages - 1);
      return;
    }
    const index = Math.round(scrolled / step);
    setActive(Math.min(Math.max(index, 0), pages - 1));
  }, [getStep]);

  // Re-measure when the cards arrive, the language changes or the window resizes
  useEffect(() => {
    const track = trackRef.current;
    if (track) track.scrollTo({ left: 0 });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [update, count, lang]);

  const scrollToIndex = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const left = index * getStep();
    track.scrollTo({ left: isRtl() ? -left : left, behavior: "smooth" });
  };

  const scrollByStep = (dir: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const left = dir * getStep();
    track.scrollBy({ left: isRtl() ? -left : left, behavior: "smooth" });
  };

  // Nothing to show (API down or no active services): hide the whole section
  if (!isLoading && (isError || count === 0)) return null;

  return (
    <section className="w-full bg-slate-50 py-16 text-slate-800 sm:py-20">
      <div className="mx-auto max-w-screen-3xl px-5 lg:gap-12 lg:px-10 2xl:px-25">
        {/* Header */}
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
          <div className="max-w-xl">
            <p className="flex items-center gap-3 text-xs font-semibold text-slate-800 sm:text-sm">
              <span className="h-0.5 w-8 rounded-full bg-red-400" />
              {t.label}
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
              {t.title}
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-slate-600">
              {t.intro}
            </p>
          </div>

          <div className="lg:w-[34%] lg:border-s lg:border-slate-300 lg:ps-10">
            <p className="text-sm leading-relaxed text-slate-600">{t.side}</p>
          </div>
        </div>

        {/* Carousel */}
        <div
          ref={trackRef}
          onScroll={update}
          aria-busy={isLoading}
          className="mt-14 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] scrollbar-none [&::-webkit-scrollbar]:hidden"
        >
          {isLoading
            ? Array.from({ length: 6 }, (_, i) => (
                <div key={i} className={cardWidth}>
                  <div className="aspect-7/8 animate-pulse rounded-2xl bg-slate-200" />
                  <div className="mt-4 h-3 w-4/5 animate-pulse rounded bg-slate-200" />
                </div>
              ))
            : services.map((service, i) => {
                const no = String(i + 1).padStart(2, "0");
                const title =
                  `${service.card.title} ${service.card.tagline}`.trim();
                const image = service.cardImage?.[0]?.url;

                return (
                  <article key={service._id} className={cardWidth}>
                    {/* Opens the detail page: /services/<slug>/<id> */}
                    <Link
                      href={`/services/${service.slug}/${service._id}`}
                      className="group relative block aspect-7/8 overflow-hidden rounded-2xl bg-linear-to-br from-sky-600 to-blue-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-800 focus-visible:ring-offset-2"
                    >
                      {image && (
                        <Image
                          src={image}
                          alt={title}
                          fill
                          sizes="(min-width: 1280px) 16vw, (min-width: 1024px) 24vw, (min-width: 768px) 32vw, (min-width: 640px) 48vw, 72vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      )}
                      <div className="absolute inset-0 bg-linear-to-t from-slate-900/90 via-slate-900/20 to-transparent" />

                      <div className="absolute inset-x-0 bottom-0 p-4">
                        <div className="flex items-center gap-2 text-[10px] font-semibold text-white">
                          <span>{no}</span>
                          <span className="h-px w-6 bg-white/70" />
                        </div>
                        <div className="mt-2 flex items-end justify-between gap-3">
                          <h3 className="text-sm font-semibold leading-snug text-white">
                            {title}
                          </h3>
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/80 text-white transition-colors group-hover:bg-white group-hover:text-slate-800">
                            <ArrowRight />
                          </span>
                        </div>
                      </div>
                    </Link>

                    <p className="mt-4 text-xs leading-relaxed text-slate-500">
                      {service.card.description}
                    </p>
                  </article>
                );
              })}
        </div>

        {/* Controls */}
        {!isLoading && pageCount > 1 && (
          <div className="mt-10 flex items-center gap-4">
            <button
              type="button"
              onClick={() => scrollByStep(-1)}
              disabled={active === 0}
              aria-label={t.prev}
              className={navButtonClass}
            >
              <ChevronLeft />
            </button>

            <div className="flex items-center gap-2">
              {Array.from({ length: pageCount }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => scrollToIndex(i)}
                  aria-label={t.goTo(i + 1)}
                  aria-current={i === active}
                  className={`h-2 rounded-full transition-all ${
                    i === active
                      ? "w-6 bg-slate-800"
                      : "w-2 bg-slate-300 hover:bg-slate-400"
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => scrollByStep(1)}
              disabled={active >= pageCount - 1}
              aria-label={t.next}
              className={navButtonClass}
            >
              <ChevronRight />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default Services;
