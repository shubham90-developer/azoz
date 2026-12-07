"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { BsBuilding, BsChevronDown, BsQuestionLg } from "react-icons/bs";
import {
  FaGlobeAmericas,
  FaHandshake,
  FaPlay,
  FaRegStar,
} from "react-icons/fa";

/* ---------- Config: change these to your own values ---------- */
// Only the ID part of https://youtu.be/zBGTkVAdyo4
const YOUTUBE_ID = "zBGTkVAdyo4";
const VIDEO_POSTER = "/img/about/1.webp";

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

/* ---------- Data ---------- */
const categories = [
  {
    name: "General",
    items: [
      {
        q: "What services do you offer?",
        a: "We provide interior design, space planning, operable wall systems, movable partitions, acoustic solutions, project management, and turnkey fit-out services.",
      },
      {
        q: "What industries do you serve?",
        a: "We serve hospitality, commercial offices, educational institutions, conference centers, restaurants, exhibition halls, and residential projects.",
      },
    ],
  },
  {
    name: "Project",
    items: [
      {
        q: "How long does a typical project take?",
        a: "Project timelines vary based on scope and complexity. Most projects are completed within a few weeks to several months.",
      },
      {
        q: "Do you provide customized design solutions?",
        a: "Yes, all our solutions are tailored to meet the specific requirements, objectives, and budget of each client.",
      },
      {
        q: "What are operable walls?",
        a: "Operable walls are movable partition systems that allow large spaces to be divided into smaller functional areas while maintaining flexibility.",
      },
    ],
  },
  {
    name: "Support",
    items: [
      {
        q: "What support do you provide after installation?",
        a: "We provide 24/7 support, regular maintenance and quick service visits, so your space keeps working smoothly for years.",
      },
      {
        q: "How can I reach your team?",
        a: "Use the contact page to send us a message any time. Our support team is available 24/7 and will get back to you quickly.",
      },
    ],
  },
];

const stats = [
  {
    icon: <FaHandshake className="h-8 w-8" />,
    end: 20,
    suffix: "+",
    label: "Years of Experience",
  },
  {
    icon: <BsBuilding className="h-7 w-7" />,
    end: 7000,
    suffix: "+",
    label: "Completed Projects",
  },
  {
    icon: <FaRegStar className="h-7 w-7" />,
    end: 4000,
    suffix: "+",
    label: "Satisfied Clients",
  },
  {
    icon: <FaGlobeAmericas className="h-7 w-7" />,
    end: 3,
    suffix: "",
    label: "Worldwide Branches",
  },
];

/* ---------- Video card: stacked, tilted layers ---------- */
const VideoCard = () => {
  const [playing, setPlaying] = useState(false);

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
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${YOUTUBE_ID}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
            title="Introduction video"
            className="absolute inset-0 h-full w-full"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={VIDEO_POSTER}
              alt="Introduction video preview"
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
              aria-label="Play introduction video"
              className="group absolute left-1/2 top-1/2 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#0a1f5c] shadow-2xl outline-none ring-8 ring-white/25 transition hover:scale-105 focus-visible:ring-red-400 sm:h-28 sm:w-28"
            >
              <span
                aria-hidden="true"
                className="absolute -inset-6 animate-ping rounded-full border border-white/40 motion-reduce:hidden"
              />
              <FaPlay className="h-7 w-7 translate-x-0.5 text-[#0a1f5c] transition-colors group-hover:text-red-500 sm:h-8 sm:w-8" />
            </button>

            {/* glass caption, bottom-left */}
            <div className="absolute bottom-4 left-4 right-4 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-md sm:bottom-6 sm:left-6 sm:right-auto sm:px-5">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-red-400">
                Intro video
              </p>
              <p className="text-sm font-bold text-white sm:text-base">
                Meet the team behind your space
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

/* ---------- FAQ: category tabs + soft cards ---------- */
const Faq = () => {
  const [tab, setTab] = useState(0);
  const [open, setOpen] = useState<number | null>(0);
  const uid = useId();
  const items = categories[tab].items;

  return (
    <div className="mt-8">
      <div
        role="tablist"
        aria-label="FAQ categories"
        className="inline-flex flex-wrap gap-1 rounded-full bg-white p-1 ring-1 ring-slate-200"
      >
        {categories.map((c, i) => {
          const active = tab === i;
          return (
            <button
              key={c.name}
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
              {c.name}
            </button>
          );
        })}
      </div>

      <ul
        id={`${uid}-tabpanel`}
        role="tabpanel"
        aria-labelledby={`${uid}-tab-${tab}`}
        className="mt-5 space-y-3"
      >
        {items.map((f, i) => {
          const isOpen = open === i;
          const btnId = `${uid}-btn-${tab}-${i}`;
          const panelId = `${uid}-panel-${tab}-${i}`;

          return (
            <li
              key={f.q}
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
                  className="flex w-full items-center gap-4 rounded-2xl p-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:p-5"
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
                    {f.q}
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
                  <p className="px-4 pb-5 pl-18 pr-6 text-sm leading-relaxed text-slate-600 sm:px-5 sm:pb-6 sm:pl-21">
                    {f.a}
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

/* ---------- Counter (original design, unchanged) ---------- */
const Counter = () => (
  <section className="w-full bg-slate-50 px-4 pb-2 sm:px-6 sm:pb-8 lg:px-8">
    <div className="mx-auto max-w-screen-3xl lg:px-10 2xl:px-25">
      {/* Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-[#071a4d] via-[#0a2566] to-[#0d3590] shadow-[0_20px_50px_-15px_rgba(7,26,77,0.6)]">
        {/* Dotted accent, top-right */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-6 top-6 hidden h-24 w-24 bg-[radial-gradient(circle,#93c5fd_1.5px,transparent_1.5px)] bg-size-[12px_12px] opacity-30 lg:block"
        />

        <div className="relative flex flex-col lg:flex-row lg:items-stretch">
          {/* Building image, fades into the navy */}
          <div className="relative h-44 w-full shrink-0 sm:h-52 lg:h-auto lg:w-[22%]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/img/home-banner/5.png"
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-linear-to-t from-[#071a4d] via-[#071a4d]/30 to-transparent lg:bg-linear-to-r lg:from-transparent lg:via-[#071a4d]/30 lg:to-[#0a2566]"
            />
          </div>

          {/* Heading */}
          <div className="flex flex-1 flex-col justify-center px-6 pb-2 pt-2 sm:px-8 lg:py-10">
            <p className="flex items-center gap-3 text-xs font-semibold text-red-500 sm:text-sm">
              <span className="h-0.5 w-8 rounded-full bg-red-500" />
              Trusted by Leading Brands
            </p>
            <h2 className="mt-3 max-w-md text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl xl:text-4xl">
              Milestones that We Are Proud of Reaching
            </h2>
          </div>

          {/* Stats */}
          <dl className="grid grid-cols-2 gap-y-6 px-4 pb-6 pt-4 sm:grid-cols-4 sm:divide-x sm:divide-white/15 sm:px-6 lg:w-[52%] lg:shrink-0 lg:py-10 lg:pr-10">
            {stats.map((s) => (
              <div
                key={s.label}
                className="flex flex-col items-center justify-center gap-1.5 px-2 text-center sm:px-3"
              >
                {/* dt first in the DOM (correct semantics), shown last */}
                <dt className="order-last text-[11px] font-medium text-blue-100/80 sm:text-sm">
                  {s.label}
                </dt>
                <dd className="flex flex-col items-center gap-1.5 text-2xl font-extrabold text-white sm:text-2xl xl:text-3xl">
                  <span aria-hidden="true" className="text-red-500">
                    {s.icon}
                  </span>
                  <CountUp end={s.end} suffix={s.suffix} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  </section>
);

/* ---------- Section ---------- */
const VideoFaq3 = () => {
  return (
    <>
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
            {/* Left: intro video */}
            <VideoCard />

            {/* Right: FAQ */}
            <div>
              <p className="flex items-center gap-3 text-xs font-semibold text-slate-800 sm:text-sm">
                <span className="h-0.5 w-8 rounded-full bg-red-500" />
                Frequently Asked Questions
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl xl:text-4xl">
                Got questions? Start here
              </h2>
              <p className="mt-4 max-w-xl leading-relaxed text-slate-600">
                Browse our frequently asked questions to learn more about our
                services, project process, timelines, design solutions, and
                support. Find clear answers to help you make informed decisions.
              </p>

              <Faq />
            </div>
          </div>
        </div>
      </section>

      {/* Counter attached directly below (no gap) */}
      <Counter />
    </>
  );
};

export default VideoFaq3;
