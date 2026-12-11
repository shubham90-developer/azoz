"use client";

import Image from "next/image";
import Link from "next/link";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { FiArrowRight, FiShield } from "react-icons/fi";
import { useGetBannersQuery, type Banner, type Lang } from "@/store/bannerApi";
import { useLang } from "@/store/useLang";
/* ----------------------------- Config ----------------------------- */

const AUTOPLAY_MS = 6000;
const STRIP_REM = 7; // width of a collapsed side strip on desktop (rem)
const FALLBACK_IMAGE = "/img/home-banner/2.webp";

type Slide = {
  id: string; // unique key for React
  eyebrow: string;
  /** shown vertically on the collapsed desktop strip */
  label: string;
  headline: { text: string; accent?: boolean }[];
  description: string;
  cta: { text: string; href: string };
  note: string;
  stats: { value: string; label: string }[];
  image: string;
  /** object-position so the people stay in frame when the photo is cropped */
  position: string;
};

// The site switches language without changing the URL, so a leading /ar is removed
const cleanHref = (href: string) => href.replace(/^\/ar(?=\/|$)/, "") || "/";

// Picks the banner text and image for the visitor's language
const toSlide = (b: Banner, lang: Lang): Slide => {
  const other: Lang = lang === "en" ? "ar" : "en";

  return {
    id: b._id,
    eyebrow: b.eyebrow[lang],
    label: b.verticalText[lang],
    headline: [
      { text: b.titleStart[lang] },
      { text: ` ${b.titleHighlight[lang]}`, accent: true },
      { text: b.titleEnd[lang] },
    ],
    description: b.description[lang],
    cta: { text: b.cta.label[lang], href: cleanHref(b.cta.href[lang]) },
    note: b.sideNote[lang],
    stats: b.stats.map((s) => ({ value: s.value[lang], label: s.label[lang] })),
    // use the other language's image if this one has none yet
    image:
      b.bgImages[lang][0]?.url ?? b.bgImages[other][0]?.url ?? FALLBACK_IMAGE,
    position: "60% center",
  };
};

/* ----------------------------- Component ----------------------------- */

const BannerSlider = ({
  slides,
  isRtl,
}: {
  slides: Slide[];
  isRtl: boolean;
}) => {
  const count = slides.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false); // hover / focus
  const [userPaused] = useState(false); // play / pause button
  const [reduced, setReduced] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);

  const goTo = useCallback(
    (i: number) => setActive((i + count) % count),
    [count],
  );
  const running = !paused && !userPaused && !reduced;

  // respect "reduce motion"
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);

    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // autoslide (restarts after every slide change or when resumed)
  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(
      () => setActive((a) => (a + 1) % count),
      AUTOPLAY_MS,
    );
    return () => window.clearTimeout(id);
  }, [active, running, count]);

  // swipe support for touch screens
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (!touch.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touch.current.x;
    const dy = t.clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      goTo(active + (dx < 0 !== isRtl ? 1 : -1));
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const next = isRtl ? "ArrowLeft" : "ArrowRight";
    const prev = isRtl ? "ArrowRight" : "ArrowLeft";
    if (e.key === next) goTo(active + 1);
    if (e.key === prev) goTo(active - 1);
  };

  // pause on mouse hover / keyboard focus (ignore touch so taps don't freeze it)
  const onPointerEnter = (e: React.PointerEvent) =>
    e.pointerType === "mouse" && setPaused(true);
  const onPointerLeave = (e: React.PointerEvent) =>
    e.pointerType === "mouse" && setPaused(false);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured services"
      onKeyDown={onKeyDown}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      style={
        {
          "--bw": `calc(100vw - ${(count - 1) * STRIP_REM}rem)`,
        } as React.CSSProperties
      }
      className="relative h-170 w-full overflow-hidden bg-linear-to-b from-[#cfe4ff] via-[#e3f0ff] to-white text-[#0a1f52] sm:h-180 lg:flex lg:h-[calc(100svh-4.5rem)] lg:max-h-205 lg:min-h-160 lg:bg-none lg:bg-[#0a1f52] lg:text-white"
    >
      <style>{`@keyframes banner-progress{from{transform:scaleX(0)}to{transform:scaleX(1)}}`}</style>

      {slides.map((slide, i) => {
        const isActive = i === active;
        const Heading = i === 0 ? "h1" : "h2";

        return (
          <div
            key={slide.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}`}
            className={`absolute inset-0 overflow-hidden transition-[opacity,visibility,flex] duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none lg:relative lg:inset-auto ${
              isActive
                ? "visible z-10 opacity-100 lg:flex-[1_1_0%]"
                : "pointer-events-none invisible z-0 opacity-0 lg:pointer-events-auto lg:visible lg:flex-[0_0_7rem] lg:opacity-100"
            }`}
          >
            {/* Photo: bottom half on mobile/tablet (fades into the sky), full-bleed on desktop */}
            <div className="absolute inset-x-0 bottom-0 h-[50%] mask-[linear-gradient(to_bottom,transparent,black_24%)] sm:h-[52%] lg:inset-0 lg:h-full lg:mask-none">
              <Image
                src={slide.image}
                alt=""
                fill
                priority={i === 0}
                sizes="100vw"
                style={{ objectPosition: slide.position }}
                className={`object-cover transition-transform duration-1400 ease-out motion-reduce:transition-none ${
                  isActive ? "scale-100" : "scale-110"
                }`}
              />
            </div>

            {/* Dark readability overlay: desktop only */}
            <div className="absolute inset-0 hidden lg:block lg:bg-linear-to-r lg:from-[#0a1f52]/95 lg:via-[#0a1f52]/55 lg:to-transparent" />

            {/* Tint on collapsed strips */}
            <div
              className={`absolute inset-0 bg-red-400/70 transition-opacity duration-700 ${
                isActive ? "opacity-0" : "opacity-100"
              }`}
            />

            {/* Collapsed strip (desktop only): number + vertical title */}
            {!isActive && (
              <>
                <div className="absolute inset-0 hidden flex-col items-center justify-between py-9 lg:flex">
                  <span className="flex flex-col items-center gap-2 text-sm text-white">
                    {String(i + 1).padStart(2, "0")}
                    <span className="h-px w-7 bg-white/40" />
                  </span>
                  <span className="rotate-180 text-sm tracking-wide text-white/90 [writing-mode:vertical-rl]">
                    {slide.label}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Show slide ${i + 1}: ${slide.label}`}
                  className="absolute inset-0 z-20 hidden cursor-pointer transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white lg:block"
                />
              </>
            )}

            {/* Slide content: top on mobile, vertically centred on desktop */}
            <div className="absolute inset-y-0 start-0 flex w-full flex-col justify-start px-5 pt-6 sm:px-10 sm:pt-10 lg:w-(--bw) lg:justify-center lg:px-16 lg:pt-0 xl:px-20">
              <div
                className={`max-w-3xl transition-[opacity,transform,visibility] duration-700 motion-reduce:transition-none ${
                  isActive
                    ? "visible translate-y-0 opacity-100 delay-300"
                    : "invisible translate-y-6 opacity-0"
                }`}
              >
                {/* Badge pill on mobile, small caps eyebrow on desktop */}
                <p className="inline-flex items-center gap-2.5 rounded-full bg-white px-3.5 py-2 text-[13px] leading-tight font-semibold text-[#0a1f52] shadow-sm shadow-blue-900/10 sm:text-sm lg:gap-4 lg:rounded-none lg:bg-transparent lg:p-0 lg:text-xs lg:font-medium lg:tracking-[0.22em] lg:text-[#a5d8ff] lg:uppercase lg:shadow-none">
                  <FiShield
                    size={20}
                    className="shrink-0 text-[#0b3fc7] lg:hidden"
                  />
                  <span className="hidden h-px w-8 bg-[#7cc8ff] lg:block" />
                  {slide.eyebrow}
                </p>

                <Heading className="mt-5 text-[1.75rem] leading-[1.15] font-bold tracking-tight sm:text-4xl lg:mt-4 lg:text-4xl lg:leading-[1.08] lg:font-semibold xl:text-5xl">
                  {slide.headline.map((line, lineIdx) => (
                    <span
                      key={lineIdx}
                      className={`block ${
                        line.accent ? "text-[#0b3fc7] lg:text-[#7cc8ff]" : ""
                      }`}
                    >
                      {line.text}
                    </span>
                  ))}
                </Heading>

                <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-[#0a1f52]/80 sm:max-w-md sm:text-lg lg:mt-5 lg:text-white/85">
                  {slide.description}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-4 lg:gap-x-6">
                  <Link
                    href={slide.cta.href}
                    className="inline-flex items-center gap-2.5 rounded-full border border-transparent bg-slate-800 px-5 py-3 text-sm font-semibold text-nowrap text-white shadow-lg shadow-amber-400/30 transition-all hover:-translate-y-0.5 hover:bg-red-500 lg:gap-3 lg:rounded-sm lg:border-white/70 lg:bg-transparent lg:px-6 lg:py-3.5 lg:text-xs lg:tracking-[0.12em] lg:text-white lg:uppercase lg:shadow-none lg:hover:translate-y-0 lg:hover:bg-white lg:hover:text-[#0a1f52]"
                  >
                    {slide.cta.text}
                    <FiArrowRight size={16} className="rtl:rotate-180" />
                  </Link>

                  <p className="hidden max-w-64 border-s border-white/25 ps-5 text-sm leading-relaxed text-white/75 lg:block">
                    {slide.note}
                  </p>
                </div>

                {/* Stats: desktop only */}
                <dl className="mt-10 hidden max-w-lg grid-cols-3 divide-x divide-white/20 lg:grid">
                  {slide.stats.map((s, idx) => (
                    <div key={s.label} className={idx === 0 ? "pe-5" : "px-5"}>
                      <dd className="text-2xl font-semibold tracking-tight">
                        {s.value}
                      </dd>
                      <dt className="mt-1 text-sm text-white/75">{s.label}</dt>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            {/* Autoslide progress bar */}
            {isActive && running && (
              <span className="absolute inset-x-0 bottom-0 z-10 h-0.5 bg-[#0a1f52]/10 lg:bg-white/15">
                <span
                  key={`bar-${active}`}
                  className="block h-full origin-left rtl:origin-right bg-[#0b3fc7] lg:bg-[#7cc8ff]"
                  style={{
                    animation: `banner-progress ${AUTOPLAY_MS}ms linear forwards`,
                  }}
                />
              </span>
            )}
          </div>
        );
      })}

      {/* Dots (mobile + tablet; desktop uses the side strips) */}
      <div className="absolute bottom-4 start-3 z-20 flex items-center sm:start-8 lg:hidden">
        {slides.map((slide, i) => (
          <button
            key={slide.id}
            type="button"
            onClick={() => goTo(i)}
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === active}
            className="flex h-10 items-center px-1.5"
          >
            <span
              className={`block h-1.5 rounded-full shadow-sm transition-all duration-500 ${
                i === active ? "w-8 bg-[#0b3fc7]" : "w-2.5 bg-white/80"
              }`}
            />
          </button>
        ))}
      </div>
    </section>
  );
};

/* ----------------------------- Data wrapper ----------------------------- */

const HomeBanner = () => {
  const lang = useLang();
  const { data, isLoading, isError } = useGetBannersQuery();

  if (isLoading) {
    // same height as the banner so the page does not jump
    return (
      <section
        aria-busy="true"
        className="h-170 w-full animate-pulse bg-[#0a1f52]/10 sm:h-180 lg:h-[calc(100svh-4.5rem)] lg:max-h-205 lg:min-h-160"
      />
    );
  }

  if (isError || !data || data.length === 0) return null;

  const slides = data.map((b) => toSlide(b, lang));

  // key resets the slider position when the language changes
  return <BannerSlider key={lang} slides={slides} isRtl={lang === "ar"} />;
};

export default HomeBanner;
