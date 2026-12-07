"use client";

import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
import type { IconType } from "react-icons";
import {
  LuAnchor,
  LuArrowUpRight,
  LuBuilding2,
  LuLandmark,
  LuLibrary,
  LuMountain,
  LuSprout,
  LuWaves,
} from "react-icons/lu";

// Put your images in /public/img/services/ (or change these paths / URLs).

type Service = {
  id: string;
  title: string;
  tagline: string;
  description: string;
  icon: IconType;
  image: string; // photo for this particular service
  fallback: string; // gradient shown if the image is missing
};

const services: Service[] = [
  {
    id: "1",
    title: "Operable Wall",
    tagline: "Abu Dhabi",
    description:
      "Advanced operable wall systems in Abu Dhabi for hotels, offices, and commercial spaces.",
    icon: LuLandmark,
    image: "/img/services/s1.webp",
    fallback: "from-sky-600 to-blue-800",
  },
  {
    id: "2",
    title: "Operable Wall",
    tagline: "Dubai",
    description:
      "Smart operable wall installations in Dubai for modern space management needs.",
    icon: LuBuilding2,
    image: "/img/services/s2.webp",
    fallback: "from-indigo-600 to-blue-900",
  },
  {
    id: "3",
    title: "Operable Wall",
    tagline: "Sharjah",
    description:
      "Flexible and acoustic operable wall solutions tailored for Sharjah businesses.",
    icon: LuLibrary,
    image: "/img/services/s3.webp",
    fallback: "from-slate-600 to-slate-900",
  },
  {
    id: "4",
    title: "Operable Wall",
    tagline: "Ajman",
    description:
      "Premium operable wall solutions in Ajman, delivering flexible space management and acoustic performance.",
    icon: LuAnchor,
    image: "/img/services/s4.webp",
    fallback: "from-emerald-600 to-teal-900",
  },
  {
    id: "5",
    title: "Operable Wall",
    tagline: "Ras Al Khaimah",
    description:
      "Premium operable wall solutions in Ras Al Khaimah, offering flexible space management and acoustic privacy.",
    icon: LuMountain,
    image: "/img/services/s5.webp",
    fallback: "from-green-600 to-emerald-900",
  },
  {
    id: "6",
    title: "Operable Wall",
    tagline: "Fujairah",
    description:
      "Premium operable wall solutions in Fujairah, delivering flexible space management and acoustic performance.",
    icon: LuWaves,
    image: "/img/services/s6.webp",
    fallback: "from-blue-600 to-indigo-900",
  },
  {
    id: "7",
    title: "Operable Wall",
    tagline: "Al Ain",
    description:
      "Premium operable wall solutions in Al Ain, providing flexible space management and acoustic privacy.",
    icon: LuSprout,
    image: "/img/services/s7.webp",
    fallback: "from-teal-600 to-cyan-900",
  },
];

const ServiceCard: React.FC<{ service: Service; index: number }> = ({
  service,
  index,
}) => {
  const Icon = service.icon;
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <Link
      href={`/services/${service.title}/${service.id}`}
      className="group relative block aspect-4/5 overflow-hidden rounded-3xl bg-slate-900 shadow-xl shadow-slate-900/10 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-blue-900/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
    >
      {/* service image (gradient fallback behind it) */}
      <div className={`absolute inset-0 bg-linear-to-br ${service.fallback}`} />
      {!imgFailed && (
        <Image
          src={service.image}
          alt={`${service.title} ${service.tagline}`}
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
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
        <span className="rounded-full border border-white/20 bg-black/20 px-3 py-1 text-xs font-semibold tabular-nums text-white/80 backdrop-blur">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>

      {/* bottom content */}
      <div className="absolute inset-x-0 bottom-0 p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
          {service.tagline}
        </p>
        <div className="mt-1 flex items-end justify-between gap-4">
          <h3 className="text-2xl font-bold leading-tight tracking-tight text-white">
            {service.title}
          </h3>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-slate-900 transition-all duration-300 group-hover:bg-blue-600 group-hover:text-white">
            <LuArrowUpRight
              className="h-5 w-5 transition-transform duration-300 group-hover:rotate-45"
              aria-hidden="true"
            />
          </span>
        </div>

        {/* description reveals on hover (always visible on touch screens) */}
        <div className="grid grid-rows-[1fr] transition-all duration-500 md:grid-rows-[0fr] md:group-hover:grid-rows-[1fr]">
          <p className="overflow-hidden pt-3 text-sm leading-relaxed text-slate-200 md:opacity-0 md:transition-opacity md:duration-500 md:group-hover:opacity-100">
            {service.description}
          </p>
        </div>
      </div>
    </Link>
  );
};

const Services: React.FC = () => {
  return (
    <section id="services" className="relative bg-slate-50">
      {/* ───────── Cards ───────── */}
      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, i) => (
            <ServiceCard key={service.id} service={service} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;
