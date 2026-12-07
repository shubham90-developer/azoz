"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

const industries = [
  {
    id: "01",
    title: "Operable Wall Abu Dhabi",
    desc: "Advanced operable wall systems in Abu Dhabi for hotels, offices, and commercial spaces.",
    img: "/img/services/s1.webp",
  },
  {
    id: "02",
    title: "Operable Wall Dubai",
    desc: "Smart operable wall installations in Dubai for modern space management needs.",
    img: "/img/services/s2.webp",
  },
  {
    id: "03",
    title: "Operable Wall Sharjah",
    desc: "Flexible and acoustic operable wall solutions tailored for Sharjah businesses.",
    img: "/img/services/s3.webp",
  },
  {
    id: "04",
    title: "Operable Wall Ajman",
    desc: "Premium operable wall solutions in Ajman, delivering flexible space management and acoustic performance.",
    img: "/img/services/s4.webp",
  },
  {
    id: "05",
    title: "Operable Wall Ras Al Khaimah",
    desc: "Premium operable wall solutions in Ras Al Khaimah, offering flexible space management and acoustic privacy.",
    img: "/img/services/s5.webp",
  },
  {
    id: "06",
    title: "Operable Wall Fujairah",
    desc: "Premium operable wall solutions in Fujairah, delivering flexible space management and acoustic performance.",
    img: "/img/services/s6.webp",
  },
  {
    id: "07",
    title: "Operable Wall Al Ain",
    desc: "Premium operable wall solutions in Al Ain, providing flexible space management and acoustic privacy.",
    img: "/img/services/s7.webp",
  },
];

const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

const ArrowRight = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg {...iconProps} strokeWidth="1.8" className={className}>
    <path d="M5 12h14" />
    <path d="m13 6 6 6-6 6" />
  </svg>
);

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

const Services = () => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [pageCount, setPageCount] = useState(industries.length);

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
  }, [getStep]);

  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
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
              Our Services
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
              Solutions for every corner
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-slate-600">
              We provide innovative interior design solutions that transform
              every corner into a beautiful, functional, and comfortable space.
            </p>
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

        {/* Carousel */}
        <div
          ref={trackRef}
          onScroll={update}
          className="mt-14 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] scrollbar-none [&::-webkit-scrollbar]:hidden"
        >
          {industries.map((item) => (
            <article
              key={item.id}
              className="w-[72%] shrink-0 snap-start sm:w-[calc((100%-24px)/2)] md:w-[calc((100%-48px)/3)] lg:w-[calc((100%-72px)/4)] xl:w-[calc((100%-120px)/6)]"
            >
              <Link
                href={`/services/${encodeURIComponent(item.title)}/${item.id}`}
                className="group relative block aspect-7/8 overflow-hidden rounded-2xl bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-800 focus-visible:ring-offset-2"
              >
                <Image
                  src={item.img}
                  alt={item.title}
                  fill
                  sizes="(min-width: 1280px) 16vw, (min-width: 1024px) 24vw, (min-width: 768px) 32vw, (min-width: 640px) 48vw, 72vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-linear-to-t from-slate-900/90 via-slate-900/20 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 p-4">
                  <div className="flex items-center gap-2 text-[10px] font-semibold text-white">
                    <span>{item.id}</span>
                    <span className="h-px w-6 bg-white/70" />
                  </div>
                  <div className="mt-2 flex items-end justify-between gap-3">
                    <h3 className="text-sm font-semibold leading-snug text-white">
                      {item.title}
                    </h3>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/80 text-white transition-colors group-hover:bg-white group-hover:text-slate-800">
                      <ArrowRight />
                    </span>
                  </div>
                </div>
              </Link>

              <p className="mt-4 text-xs leading-relaxed text-slate-500">
                {item.desc}
              </p>
            </article>
          ))}
        </div>

        {/* Controls */}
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
      </div>
    </section>
  );
};

export default Services;
