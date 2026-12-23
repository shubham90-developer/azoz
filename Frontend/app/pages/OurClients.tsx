"use client";

import Image from "next/image";
import Link from "next/link";
import React from "react";
import { FiArrowRight } from "react-icons/fi";
import {
  useGetTrustedClientsQuery,
  type TrustedLogo,
} from "@/store/trustedClientsApi";
import { useLang } from "@/store/useLang";

/* ----------------------------- Config ----------------------------- */

const SPEED_SECONDS = 40; // time for one full loop (higher = slower)
const MIN_PER_HALF = 10; // repeat a short logo list so the strip never shows gaps

// The track holds two identical halves and slides exactly -50% for a seamless loop.
const buildHalf = (logos: TrustedLogo[]): TrustedLogo[] => {
  if (!Array.isArray(logos) || logos.length === 0) return [];
  const repeat = Math.max(1, Math.ceil(MIN_PER_HALF / logos.length));
  return Array.from({ length: repeat }, () => logos).flat();
};

// The site switches language without changing the URL, so a leading /ar is removed
const cleanHref = (href: string) => href.replace(/^\/ar(?=\/|$)/, "") || "/";

/* ----------------------------- Component ----------------------------- */

const OurClients = () => {
  const lang = useLang();
  const { data, isLoading, isError } = useGetTrustedClientsQuery();

  if (isLoading) {
    // same height as the strip so the page does not jump
    return (
      <section
        aria-busy="true"
        className="h-20 animate-pulse border-b border-slate-200 bg-slate-50"
      />
    );
  }

  if (isError || !data) return null;

  const half = buildHalf(data.logos);

  return (
    <section
      aria-label={data.linkLabel[lang]}
      className="border-b border-slate-200 bg-slate-50"
    >
      <style>{`
        @keyframes clients-marquee {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }
        .clients-track {
          animation: clients-marquee ${SPEED_SECONDS}s linear infinite;
          will-change: transform;
        }
        .clients-marquee:hover .clients-track {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .clients-track { animation: none; }
        }
      `}</style>

      <div className="mx-auto flex h-20 max-w-screen-3xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-10 2xl:px-25">
        {/* Heading */}
        <div className="order-1 shrink-0 lg:pe-8 xl:pe-10">
          <p className="text-lg leading-tight font-semibold text-[#0a1f52] sm:text-xl">
            {data.trustedLabel[lang]}
          </p>
          <p className="text-lg leading-tight font-semibold text-[#0a1f52] sm:text-xl">
            <span className="text-[#0b3fc7]">{data.count[lang]}</span>{" "}
            {data.countLabel[lang]}
          </p>
        </div>

        {/* Link */}
        <Link
          href={cleanHref(data.linkHref)}
          className="group order-2 ms-auto inline-flex shrink-0 items-center gap-2.5 text-xs font-semibold tracking-[0.15em] text-[#0a1f52] uppercase transition-colors hover:text-[#0b3fc7] lg:order-3 lg:ms-0 lg:border-s lg:border-slate-200 lg:ps-8 xl:ps-10"
        >
          {data.linkLabel[lang]}
          <FiArrowRight
            size={18}
            className="transition-transform duration-200 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
          />
        </Link>

        {/* Continuous logo slider. dir=ltr keeps the loop direction the same in Arabic */}
        {half.length > 0 && (
          <div
            dir="ltr"
            className="clients-marquee order-3 w-full min-w-0 overflow-hidden mask-[linear-gradient(to_right,transparent,black_4%,black_96%,transparent)] lg:order-2 lg:w-auto lg:flex-1 lg:border-l lg:border-slate-200"
          >
            <div className="clients-track flex w-max items-center">
              {[0, 1].map((copy) => (
                <div
                  key={copy}
                  className="flex shrink-0 items-center"
                  aria-hidden={copy === 1}
                >
                  {half.map((logo, i) => (
                    <div
                      key={`${copy}-${i}`}
                      className="flex shrink-0 items-center px-3 sm:px-4 xl:px-5"
                    >
                      <Image
                        src={logo.url}
                        alt=""
                        width={200}
                        height={80}
                        className="h-12 w-auto max-w-none object-contain transition-transform duration-300 hover:scale-105 sm:h-14 xl:h-16"
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default OurClients;
