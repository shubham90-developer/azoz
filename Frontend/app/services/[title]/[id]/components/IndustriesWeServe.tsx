"use client";

import { useGetServiceAreasQuery } from "@/store/serviceAreasApi";
import type { Localized } from "@/store/bannerApi";
import { useLang } from "@/store/useLang";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";

const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

const ChevronLeft = () => (
  <svg {...iconProps} strokeWidth="2" className="h-4 w-4">
    <path d="m15 6-6 6 6 6" />
  </svg>
);

const ChevronRight = () => (
  <svg {...iconProps} strokeWidth="2" className="h-4 w-4">
    <path d="m9 6 6 6-6 6" />
  </svg>
);

const navButtonClass =
  "flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-800 shadow-md transition-colors hover:bg-slate-800 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-800 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-40";

const IndustriesWeServe = () => {
  const lang = useLang();
  const { data, isLoading, isError } = useGetServiceAreasQuery();
  const tr = (value?: Localized) =>
    value?.[lang] || value?.en || value?.ar || "";
  const industries = (data ?? []).map((item, index) => ({
    id: item._id,
    number: String(index + 1).padStart(2, "0"),
    title: tr(item.title),
    desc: tr(item.description),
    img: item.image?.url || "",
  }));
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [pageCount, setPageCount] = useState(1);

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
    if (!track || !step) {
      setPageCount(1);
      setActive(0);
      return;
    }

    const gap = step - (track.firstElementChild as HTMLElement).offsetWidth;
    const visible = Math.max(1, Math.round((track.clientWidth + gap) / step));
    const pages = Math.max(1, industries.length - visible + 1);
    setPageCount(pages);

    const maxScroll = track.scrollWidth - track.clientWidth;
    if (track.scrollLeft >= maxScroll - 4) {
      setActive(pages - 1);
      return;
    }
    const index = Math.round(track.scrollLeft / step);
    setActive(Math.min(Math.max(index, 0), pages - 1));
  }, [getStep, industries.length]);

  useEffect(() => {
    update();
    const track = trackRef.current;
    const observer = new ResizeObserver(update);
    if (track) observer.observe(track);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [update]);

  const scrollToIndex = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({ left: index * getStep(), behavior: "smooth" });
  };

  const scrollByStep = (dir: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: dir * getStep(), behavior: "smooth" });
  };

  return (
    <section className="w-full bg-slate-50 py-16 text-slate-800 sm:py-20">
      <div className="mx-auto max-w-screen-3xl px-5 lg:gap-12 lg:px-10 2xl:px-25">
        {/* Header */}
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
          <div className="max-w-xl">
            <p className="flex items-center gap-3 text-xs font-semibold text-slate-800 sm:text-sm">
              <span className="h-0.5 w-8 rounded-full bg-red-400" />
              Industries We Serve
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
              {industries[0]?.title ? industries[0].title + " | " : ""}
              {lang === "ar"
                ? "أنظمة الجدران المتحركة والقواطع الصوتية"
                : "Movable Wall Systems & Acoustic Partitions UAE"}
            </h2>
          </div>

          <div className="lg:w-[34%] lg:border-l lg:border-slate-300 lg:pl-10">
            <p className="text-sm leading-relaxed text-slate-600">
              Our innovative space management solutions are designed for every
              corner, helping businesses maximize functionality, flexibility,
              and efficiency. From operable walls and movable partitions to
              acoustic systems, we create adaptable environments that enhance
              productivity and optimize available space.
            </p>
          </div>
        </div>

        {!industries.length && (
          <p
            role={isError ? "alert" : "status"}
            className="py-6 text-center text-sm text-slate-500"
          >
            {isLoading
              ? lang === "ar"
                ? "جارٍ التحميل…"
                : "Loading service areas…"
              : isError
                ? lang === "ar"
                  ? "تعذر تحميل المحتوى."
                  : "Unable to load service areas."
                : lang === "ar"
                  ? "لا توجد بيانات متاحة."
                  : "No service areas available."}
          </p>
        )}
        {/* Carousel */}
        <div
          ref={trackRef}
          dir="ltr"
          onScroll={update}
          className="mt-14 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] scrollbar-none [&::-webkit-scrollbar]:hidden"
        >
          {industries.map((item) => (
            <article
              key={item.id}
              dir={lang === "ar" ? "rtl" : "ltr"}
              className="w-[72%] shrink-0 snap-start sm:w-[calc((100%-24px)/2)] md:w-[calc((100%-48px)/3)] lg:w-[calc((100%-72px)/4)] xl:w-[calc((100%-120px)/6)]"
            >
              <div className="group relative block aspect-7/8 overflow-hidden rounded-2xl bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-800 focus-visible:ring-offset-2">
                {item.img && (
                  <Image
                    src={item.img}
                    unoptimized
                    alt={item.title}
                    fill
                    sizes="(min-width: 1280px) 16vw, (min-width: 1024px) 24vw, (min-width: 768px) 32vw, (min-width: 640px) 48vw, 72vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-linear-to-t from-slate-900/90 via-slate-900/20 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 p-4">
                  <div className="flex items-center gap-2 text-[10px] font-semibold text-white">
                    <span>{item.number}</span>
                    <span className="h-px w-6 bg-white/70" />
                  </div>
                  <div className="mt-2 flex items-end justify-between gap-3">
                    <h3 className="text-sm font-semibold leading-snug text-white">
                      {item.title}
                    </h3>
                  </div>
                </div>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-slate-500">
                {item.desc}
              </p>
            </article>
          ))}
        </div>

        {/* Controls */}
        {industries.length > 0 && (
          <div className="mt-10 flex items-center gap-4">
            <button
              type="button"
              onClick={() => scrollByStep(-1)}
              disabled={active === 0}
              aria-label="Previous services"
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
                  aria-label={`Go to slide ${i + 1}`}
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
              aria-label="Next services"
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

export default IndustriesWeServe;
