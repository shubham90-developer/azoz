"use client";

import Image from "next/image";
import Link from "next/link";
import React from "react";
import { FiArrowRight } from "react-icons/fi";

/* ----------------------------- Config ----------------------------- */

const SPEED_SECONDS = 40; // time for one full loop (higher = slower)

type Logo = { name: string; src: string };

const LOGOS: Logo[] = Array.from({ length: 10 }, (_, i) => ({
  name: `Client ${i + 1}`,
  src: `/img/clients/${i + 1}.webp`,
}));

// The track holds two identical halves and slides exactly -50% for a seamless loop.
const HALF: Logo[] = [...LOGOS, ...LOGOS];

/* ----------------------------- Component ----------------------------- */

const OurClients = () => {
  return (
    <section
      aria-label="Our clients"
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
        <div className="order-1 shrink-0 lg:pr-8 xl:pr-10">
          <p className="text-lg leading-tight font-semibold text-[#0a1f52] sm:text-xl">
            Trusted by
          </p>
          <p className="text-lg leading-tight font-semibold text-[#0a1f52] sm:text-xl">
            <span className="text-[#0b3fc7]">500+</span> clients
          </p>
        </div>

        {/* Link */}
        <Link
          href="/clients"
          className="group order-2 ml-auto inline-flex shrink-0 items-center gap-2.5 text-xs font-semibold tracking-[0.15em] text-[#0a1f52] uppercase transition-colors hover:text-[#0b3fc7] lg:order-3 lg:ml-0 lg:border-l lg:border-slate-200 lg:pl-8 xl:pl-10"
        >
          Our Clients
          <FiArrowRight
            size={18}
            className="transition-transform duration-200 group-hover:translate-x-1"
          />
        </Link>

        {/* Continuous logo slider */}
        <div className="clients-marquee order-3 w-full min-w-0 overflow-hidden mask-[linear-gradient(to_right,transparent,black_4%,black_96%,transparent)] lg:order-2 lg:w-auto lg:flex-1 lg:border-l lg:border-slate-200">
          <div className="clients-track flex w-max items-center">
            {[0, 1].map((half) => (
              <div
                key={half}
                className="flex shrink-0 items-center"
                aria-hidden={half === 1}
              >
                {HALF.map((logo, i) => (
                  <div
                    key={`${half}-${i}`}
                    className="flex shrink-0 items-center px-3 sm:px-4 xl:px-5"
                  >
                    <Image
                      src={logo.src}
                      alt={half === 0 ? logo.name : ""}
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
      </div>
    </section>
  );
};

export default OurClients;
