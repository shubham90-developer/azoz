"use client";

import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
import { LuArrowUpRight } from "react-icons/lu";
import { useGetServicesQuery } from "@/store/servicesApi";
import type { ServiceListItem } from "@/store/servicesApi";
import { useLang } from "@/store/useLang";
import { ServiceIconGlyph } from "../lib/serviceIcons";
import { uiText } from "../lib/uiText";

// Gradient shown behind / instead of the photo (cycled by position)
const FALLBACKS = [
  "from-sky-600 to-blue-800",
  "from-indigo-600 to-blue-900",
  "from-slate-600 to-slate-900",
  "from-emerald-600 to-teal-900",
  "from-green-600 to-emerald-900",
  "from-blue-600 to-indigo-900",
  "from-teal-600 to-cyan-900",
];

const ServiceCard: React.FC<{ service: ServiceListItem; index: number }> = ({
  service,
  index,
}) => {
  const { card } = service;
  const image = service.cardImage?.[0]?.url;
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <Link
      href={`/services/${service.slug}/${service._id}`}
      className="group relative block aspect-4/5 overflow-hidden rounded-3xl bg-slate-900 shadow-xl shadow-slate-900/10 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-blue-900/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
    >
      {/* service image (gradient fallback behind it) */}
      <div
        className={`absolute inset-0 bg-linear-to-br ${FALLBACKS[index % FALLBACKS.length]}`}
      />
      {image && !imgFailed && (
        <Image
          src={image}
          alt={`${card.title} ${card.tagline}`}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          onError={() => setImgFailed(true)}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
        />
      )}

      {/* overlays */}
      <div className="absolute inset-0 bg-linear-to-t from-slate-950 via-slate-950/50 to-slate-950/5" />
      <div className="absolute inset-0 bg-blue-700/0 transition-colors duration-500 group-hover:bg-blue-900/30" />

      {/* top row */}
      <div className="absolute inset-x-0 top-0 flex items-start justify-between p-5">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/25 bg-white/15 text-white backdrop-blur-md transition-colors duration-300 group-hover:bg-white group-hover:text-blue-700">
          <ServiceIconGlyph name={card.icon} className="h-5 w-5" />
        </div>
        <span className="rounded-full border border-white/20 bg-black/20 px-3 py-1 text-xs font-semibold tabular-nums text-white/80 backdrop-blur">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>

      {/* bottom content */}
      <div className="absolute inset-x-0 bottom-0 p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
          {card.tagline}
        </p>
        <div className="mt-1 flex items-end justify-between gap-4">
          <h3 className="text-2xl font-bold leading-tight tracking-tight text-white">
            {card.title}
          </h3>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-slate-900 transition-all duration-300 group-hover:bg-blue-600 group-hover:text-white">
            <LuArrowUpRight
              className="h-5 w-5 transition-transform duration-300 group-hover:rotate-45 rtl:-scale-x-100 rtl:group-hover:-rotate-45"
              aria-hidden="true"
            />
          </span>
        </div>

        {/* description reveals on hover (always visible on touch screens) */}
        <div className="grid grid-rows-[1fr] transition-all duration-500 md:grid-rows-[0fr] md:group-hover:grid-rows-[1fr]">
          <p className="overflow-hidden pt-3 text-sm leading-relaxed text-slate-200 md:opacity-0 md:transition-opacity md:duration-500 md:group-hover:opacity-100">
            {card.description}
          </p>
        </div>
      </div>
    </Link>
  );
};

const Services: React.FC = () => {
  const lang = useLang();
  const t = uiText(lang);
  const { data: services, isLoading, isError } = useGetServicesQuery(lang);

  return (
    <section id="services" className="relative bg-slate-50">
      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        {isLoading ? (
          // placeholder cards so the page does not jump while loading
          <div
            aria-busy="true"
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {Array.from({ length: 6 }, (_, i) => (
              <div
                key={i}
                className="aspect-4/5 animate-pulse rounded-3xl bg-slate-200"
              />
            ))}
          </div>
        ) : isError && !services ? (
          <p role="alert" className="text-center text-slate-500">
            {t.loadError}
          </p>
        ) : !services?.length ? (
          <p className="text-center text-slate-500">{t.noServices}</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service, i) => (
              <ServiceCard key={service._id} service={service} index={i} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default Services;
