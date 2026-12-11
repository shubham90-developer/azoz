"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import type { IconType } from "react-icons";
import { BsBuilding, BsChevronDown, BsQuestionLg } from "react-icons/bs";
import {
  FaAward,
  FaGlobeAmericas,
  FaHandshake,
  FaMapMarkerAlt,
  FaPlay,
  FaRegCalendarAlt,
  FaRegSmile,
  FaRegStar,
  FaTrophy,
  FaUsers,
  FaVolumeMute,
  FaVolumeUp,
} from "react-icons/fa";
import { useGetHomeFaqQuery } from "@/store/homeFaqApi";
import type { FaqCategory, HomeFaq } from "@/store/homeFaqApi";
import { useGetCounterQuery } from "@/store/counterApi";
import type { Counter as CounterData, CounterIcon } from "@/store/counterApi";
import { useGetBannersQuery } from "@/store/bannerApi";
import { useLang } from "@/store/useLang";
import type { Lang } from "@/store/bannerApi";

/* ---------- Config ---------- */
// Shown when no poster image has been uploaded in the admin panel
const FALLBACK_POSTER = "/img/about/1.webp";
// Shown when no photo has been uploaded for the counter banner
const FALLBACK_COUNTER_IMAGE = "/img/home-banner/5.png";

// Icon key saved in the admin panel -> the icon drawn
const STAT_ICONS: Record<CounterIcon, IconType> = {
  handshake: FaHandshake,
  building: BsBuilding,
  star: FaRegStar,
  globe: FaGlobeAmericas,
  users: FaUsers,
  award: FaAward,
  trophy: FaTrophy,
  calendar: FaRegCalendarAlt,
  smile: FaRegSmile,
  "map-pin": FaMapMarkerAlt,
};

// Grid columns for the stats. Full class names so Tailwind can see them.
const statCols = (n: number) =>
  n <= 1
    ? "sm:grid-cols-1"
    : n === 2
      ? "sm:grid-cols-2"
      : n === 4
        ? "sm:grid-cols-4"
        : "sm:grid-cols-3";

/* ---------- Count-up (starts when visible, respects reduced motion) ---------- */
const CountUp = ({
  end,
  suffix = "",
  duration = 1600,
}: {
  end: number;
  suffix?: string;
  duration?: number;
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setValue(end);
      return;
    }

    let raf = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
          setValue(Math.round(end * eased));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [end, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {value}
      {suffix}
    </span>
  );
};

/* ---------- Video helpers ---------- */
const SOUND_LABEL = {
  on: { en: "Turn sound on", ar: "تشغيل الصوت" },
  off: { en: "Turn sound off", ar: "كتم الصوت" },
};

const usePrefersReducedMotion = () => {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
};

// Plays the banner video by itself (muted, looping) while the card is on screen
const AutoVideo = ({
  src,
  poster,
  lang,
}: {
  src: string;
  poster: string;
  lang: Lang;
}) => {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  // play only while at least 30% of the card is visible
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [src]);

  const label = muted ? SOUND_LABEL.on[lang] : SOUND_LABEL.off[lang];

  return (
    <>
      <video
        ref={ref}
        src={src}
        poster={poster}
        autoPlay
        muted={muted}
        loop
        playsInline
        preload="metadata"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#071a4d]/60 via-transparent to-transparent"
      />
      <button
        type="button"
        onClick={() => setMuted((m) => !m)}
        aria-label={label}
        title={label}
        className="absolute end-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-[#0a1f5c] shadow-lg outline-none transition hover:scale-105 focus-visible:ring-4 focus-visible:ring-red-400 sm:end-6 sm:top-6"
      >
        {muted ? (
          <FaVolumeMute className="h-4 w-4" />
        ) : (
          <FaVolumeUp className="h-4 w-4" />
        )}
      </button>
    </>
  );
};

const Caption = ({
  introLabel,
  caption,
}: {
  introLabel: string;
  caption: string;
}) => (
  <div className="absolute bottom-4 start-4 end-4 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-md sm:bottom-6 sm:start-6 sm:end-auto sm:px-5">
    <p className="text-[11px] font-semibold uppercase tracking-widest text-red-400">
      {introLabel}
    </p>
    <p className="text-sm font-bold text-white sm:text-base">{caption}</p>
  </div>
);

/* ---------- Video card: stacked, tilted layers ---------- */
type VideoProps = {
  videoId: string; // YouTube id, used when there is no video file
  videoUrl: string | null; // video file from the home banner
  poster: string;
  introLabel: string;
  caption: string;
  playLabel: string;
  lang: Lang;
};

const VideoCard = ({
  videoId,
  videoUrl,
  poster,
  introLabel,
  caption,
  playLabel,
  lang,
}: VideoProps) => {
  const [playing, setPlaying] = useState(false);
  const reduced = usePrefersReducedMotion();

  // With a banner video the card plays by itself. Visitors who prefer
  // reduced motion get the poster and a play button instead.
  const autoplay = !!videoUrl && !reduced;

  return (
    <div className="relative p-3 sm:p-4">
      {/* tilted layers behind */}
      <span
        aria-hidden="true"
        className="absolute inset-3 rotate-3 rounded-4xl bg-red-400/90 sm:inset-4"
      />
      <span
        aria-hidden="true"
        className="absolute inset-3 -rotate-2 rounded-4xl bg-blue-200 sm:inset-4"
      />

      <div className="relative aspect-4/3 overflow-hidden rounded-4xl bg-[#0a1f5c] shadow-2xl shadow-slate-900/25">
        {autoplay && videoUrl ? (
          <>
            <AutoVideo src={videoUrl} poster={poster} lang={lang} />
            <Caption introLabel={introLabel} caption={caption} />
          </>
        ) : playing && videoUrl ? (
          <video
            src={videoUrl}
            poster={poster}
            controls
            autoPlay
            playsInline
            preload="auto"
            aria-label={introLabel}
            className="absolute inset-0 h-full w-full bg-black object-cover"
          />
        ) : playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
            title={introLabel}
            className="absolute inset-0 h-full w-full"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={poster}
              alt={caption}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[#071a4d]/45"
            />

            {/* centred play button with soft rings */}
            <button
              type="button"
              onClick={() => setPlaying(true)}
              aria-label={playLabel}
              className="group absolute left-1/2 top-1/2 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#0a1f5c] shadow-2xl outline-none ring-8 ring-white/25 transition hover:scale-105 focus-visible:ring-red-400 sm:h-28 sm:w-28"
            >
              <span
                aria-hidden="true"
                className="absolute -inset-6 animate-ping rounded-full border border-white/40 motion-reduce:hidden"
              />
              <FaPlay className="h-7 w-7 translate-x-0.5 text-[#0a1f5c] transition-colors group-hover:text-red-500 sm:h-8 sm:w-8" />
            </button>

            {/* glass caption, bottom-left */}
            <Caption introLabel={introLabel} caption={caption} />
          </>
        )}
      </div>
    </div>
  );
};

/* ---------- FAQ: category tabs + soft cards ---------- */
const Faq = ({
  categories,
  tabsLabel,
  lang,
}: {
  categories: FaqCategory[];
  tabsLabel: string;
  lang: Lang;
}) => {
  const [tab, setTab] = useState(0);
  const [open, setOpen] = useState<number | null>(0);
  const uid = useId();

  // stay on a valid tab if the list of categories gets shorter
  const current = Math.min(tab, categories.length - 1);
  const items = categories[current].questions;

  return (
    <div className="mt-8">
      <div
        role="tablist"
        aria-label={tabsLabel}
        className="inline-flex flex-wrap gap-1 rounded-full bg-white p-1 ring-1 ring-slate-200"
      >
        {categories.map((c, i) => {
          const active = current === i;
          return (
            <button
              key={c._id}
              id={`${uid}-tab-${i}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={`${uid}-tabpanel`}
              onClick={() => {
                setTab(i);
                setOpen(0);
              }}
              className={`rounded-full px-5 py-2 text-sm font-semibold outline-none transition focus-visible:ring-2 focus-visible:ring-blue-500 ${
                active
                  ? "bg-[#0a1f5c] text-white shadow"
                  : "text-slate-600 hover:text-[#0a1f5c]"
              }`}
            >
              {c.name[lang]}
            </button>
          );
        })}
      </div>

      <ul
        id={`${uid}-tabpanel`}
        role="tabpanel"
        aria-labelledby={`${uid}-tab-${current}`}
        className="mt-5 space-y-3"
      >
        {items.map((f, i) => {
          const isOpen = open === i;
          const btnId = `${uid}-btn-${current}-${i}`;
          const panelId = `${uid}-panel-${current}-${i}`;

          return (
            <li
              key={f._id}
              className={`rounded-2xl transition duration-300 ${
                isOpen
                  ? "bg-white shadow-lg shadow-slate-900/5 ring-1 ring-blue-100"
                  : "bg-white/50 ring-1 ring-slate-200 hover:bg-white"
              }`}
            >
              <h3>
                <button
                  id={btnId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full items-center gap-4 rounded-2xl p-4 text-start outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:p-5"
                >
                  <span
                    aria-hidden="true"
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors ${
                      isOpen
                        ? "bg-red-400 text-[#0a1f5c]"
                        : "bg-blue-50 text-blue-700"
                    }`}
                  >
                    <BsQuestionLg className="h-4 w-4" />
                  </span>
                  <span className="flex-1 text-sm font-bold text-[#0a1f5c] sm:text-base">
                    {f.question[lang]}
                  </span>
                  <BsChevronDown
                    aria-hidden="true"
                    className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-300 motion-reduce:transition-none ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </h3>

              <div
                id={panelId}
                role="region"
                aria-labelledby={btnId}
                className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${
                  isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                }`}
              >
                <div className="overflow-hidden">
                  <p className="px-4 pb-5 ps-18 pe-6 text-sm leading-relaxed text-slate-600 sm:px-5 sm:pb-6 sm:ps-21">
                    {f.answer[lang]}
                  </p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

/* ---------- Counter (milestones banner, all text from the API) ---------- */
const CounterBanner = ({ data, lang }: { data: CounterData; lang: Lang }) => {
  const other: Lang = lang === "en" ? "ar" : "en";
  const image =
    data.image[lang][0]?.url ??
    data.image[other][0]?.url ??
    FALLBACK_COUNTER_IMAGE;

  return (
    <section className="w-full bg-slate-50 px-4 pb-2 sm:px-6 sm:pb-8 lg:px-8">
      <div className="mx-auto max-w-screen-3xl lg:px-10 2xl:px-25">
        {/* Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-[#071a4d] via-[#0a2566] to-[#0d3590] shadow-[0_20px_50px_-15px_rgba(7,26,77,0.6)] rtl:bg-linear-to-l">
          {/* Dotted accent, top corner */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute end-6 top-6 hidden h-24 w-24 bg-[radial-gradient(circle,#93c5fd_1.5px,transparent_1.5px)] bg-size-[12px_12px] opacity-30 lg:block"
          />

          <div className="relative flex flex-col lg:flex-row lg:items-stretch">
            {/* Building image, fades into the navy */}
            <div className="relative h-44 w-full shrink-0 sm:h-52 lg:h-auto lg:w-[22%]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image}
                alt=""
                aria-hidden="true"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-linear-to-t from-[#071a4d] via-[#071a4d]/30 to-transparent lg:bg-linear-to-r lg:from-transparent lg:via-[#071a4d]/30 lg:to-[#0a2566] rtl:lg:bg-linear-to-l"
              />
            </div>

            {/* Heading */}
            <div className="flex flex-1 flex-col justify-center px-6 pb-2 pt-2 sm:px-8 lg:py-10">
              <p className="flex items-center gap-3 text-xs font-semibold text-red-500 sm:text-sm">
                <span className="h-0.5 w-8 rounded-full bg-red-500" />
                {data.label[lang]}
              </p>
              <h2 className="mt-3 max-w-md text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl xl:text-4xl">
                {data.title[lang]}
              </h2>
            </div>

            {/* Stats */}
            <dl
              className={`grid grid-cols-2 gap-y-6 px-4 pb-6 pt-4 sm:divide-x sm:divide-white/15 sm:px-6 lg:w-[52%] lg:shrink-0 lg:py-10 lg:pe-10 ${statCols(data.stats.length)}`}
            >
              {data.stats.map((s, i) => {
                const Icon = STAT_ICONS[s.icon] ?? FaHandshake;
                return (
                  <div
                    key={i}
                    className="flex flex-col items-center justify-center gap-1.5 px-2 text-center sm:px-3"
                  >
                    {/* dt first in the DOM (correct semantics), shown last */}
                    <dt className="order-last text-[11px] font-medium text-blue-100/80 sm:text-sm">
                      {s.label[lang]}
                    </dt>
                    <dd className="flex flex-col items-center gap-1.5 text-2xl font-extrabold text-white sm:text-2xl xl:text-3xl">
                      <span aria-hidden="true" className="text-red-500">
                        <Icon className="h-7 w-7" />
                      </span>
                      <CountUp end={s.value} suffix={s.suffix} />
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
};

const Counter = () => {
  const lang = useLang();
  const { data, isLoading } = useGetCounterQuery();

  if (isLoading) {
    return (
      <section className="w-full bg-slate-50 px-4 pb-2 sm:px-6 sm:pb-8 lg:px-8">
        <div className="mx-auto h-44 max-w-screen-3xl animate-pulse rounded-3xl bg-slate-200 lg:mx-10 lg:h-48 2xl:mx-25" />
      </section>
    );
  }

  if (!data || data.stats.length === 0) return null;

  return <CounterBanner data={data} lang={lang} />;
};

/* ---------- Section ---------- */
const FaqSection = ({ data, lang }: { data: HomeFaq; lang: Lang }) => {
  const other: Lang = lang === "en" ? "ar" : "en";

  // The video comes from the home banner. If no banner has one, the
  // YouTube link saved for this section is used instead.
  const { data: banners } = useGetBannersQuery();
  const banner = banners?.find(
    (b) => b.bgVideos[lang][0] || b.bgVideos[other][0],
  );
  const videoUrl = banner
    ? (banner.bgVideos[lang][0]?.url ?? banner.bgVideos[other][0]?.url ?? null)
    : null;

  // poster: the one uploaded for this section, else the banner photo, else the default
  const poster =
    data.video.poster[lang][0]?.url ??
    data.video.poster[other][0]?.url ??
    banner?.bgImages[lang][0]?.url ??
    banner?.bgImages[other][0]?.url ??
    FALLBACK_POSTER;

  return (
    <section className="relative w-full overflow-hidden bg-slate-50 px-4 pb-6 pt-12 sm:px-6 sm:pt-16 lg:px-8 lg:pt-20">
      {/* soft background glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-red-500/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-blue-200/40 blur-3xl"
      />

      <div className="relative mx-auto max-w-screen-3xl lg:px-10 2xl:px-25">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
          {/* Left: intro video (key restarts it when the language changes) */}
          <VideoCard
            key={lang}
            videoId={data.video.youtubeId[lang]}
            videoUrl={videoUrl}
            lang={lang}
            poster={poster}
            introLabel={data.video.introLabel[lang]}
            caption={data.video.caption[lang]}
            playLabel={data.video.playLabel[lang]}
          />

          {/* Right: FAQ */}
          <div>
            <p className="flex items-center gap-3 text-xs font-semibold text-slate-800 sm:text-sm">
              <span className="h-0.5 w-8 rounded-full bg-red-500" />
              {data.label[lang]}
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl xl:text-4xl">
              {data.title[lang]}
            </h2>
            <p className="mt-4 max-w-xl leading-relaxed text-slate-600">
              {data.description[lang]}
            </p>

            <Faq
              categories={data.categories}
              tabsLabel={data.tabsLabel[lang]}
              lang={lang}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

const VideoFaq3 = () => {
  const lang = useLang();
  const { data, isLoading } = useGetHomeFaqQuery();

  const hasFaq = !!data && data.categories.length > 0;

  return (
    <>
      {isLoading && (
        <section
          aria-busy="true"
          className="h-130 w-full animate-pulse bg-slate-50"
        />
      )}

      {hasFaq && <FaqSection data={data} lang={lang} />}

      {/* Counter attached directly below (no gap) */}
      <Counter />
    </>
  );
};

export default VideoFaq3;
