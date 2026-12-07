import React from "react";
import Link from "next/link";
import { BsArrowRight, BsShieldCheck } from "react-icons/bs";
import { BiSprayCan, BiWrench } from "react-icons/bi";
import { FaUser } from "react-icons/fa";

type Service = {
  title: string;
  description: string;
  href: string;
  bookHref: string;
  image: string; // transparent PNG/WebP placed in /public
  icon: React.ReactNode;
  card: string; // soft tinted card background
  panel: string; // linear gradient on the right side behind the image
  iconWrap: string; // floating icon tile
  learn: string; // Learn More hover/focus colors
  book: string; // Book Now bg + focus color
  ring: string; // card hover ring
};

const services: Service[] = [
  {
    title: "Security Services",
    description: "Professional security guards, bouncers and surveillance.",
    href: "/services/security",
    bookHref: "/book?service=security",
    image: "/img/services/1.png",
    icon: <BsShieldCheck className="h-5 w-5" />,
    card: "bg-gradient-to-br from-blue-50 via-white to-white",
    panel: "bg-gradient-to-l from-blue-200 via-blue-100/60 to-transparent",
    iconWrap: "text-blue-600 shadow-blue-200/70",
    learn:
      "hover:border-blue-300 hover:text-blue-700 focus-visible:ring-blue-500",
    book: "bg-blue-600 shadow-blue-600/25 hover:bg-blue-700 focus-visible:ring-blue-500",
    ring: "hover:ring-blue-200",
  },
  {
    title: "Housekeeping",
    description: "Clean and healthy spaces for a better tomorrow.",
    href: "/services/housekeeping",
    bookHref: "/book?service=housekeeping",
    image: "/img/services/1.png",
    icon: <BiSprayCan className="h-5 w-5" />,
    card: "bg-gradient-to-br from-emerald-50 via-white to-white",
    panel:
      "bg-gradient-to-l from-emerald-200 via-emerald-100/60 to-transparent",
    iconWrap: "text-emerald-600 shadow-emerald-200/70",
    learn:
      "hover:border-emerald-300 hover:text-emerald-700 focus-visible:ring-emerald-500",
    book: "bg-emerald-600 shadow-emerald-600/25 hover:bg-emerald-700 focus-visible:ring-emerald-500",
    ring: "hover:ring-emerald-200",
  },
  {
    title: "Facility Management",
    description: "Maintenance and support for your infrastructure.",
    href: "/services/facility-management",
    bookHref: "/book?service=facility-management",
    image: "/img/services/1.png",
    icon: <BiWrench className="h-5 w-5" />,
    card: "bg-gradient-to-br from-orange-50 via-white to-white",
    panel: "bg-gradient-to-l from-orange-200 via-orange-100/60 to-transparent",
    iconWrap: "text-orange-500 shadow-orange-200/70",
    learn:
      "hover:border-orange-300 hover:text-orange-700 focus-visible:ring-orange-500",
    book: "bg-orange-500 shadow-orange-500/25 hover:bg-orange-600 focus-visible:ring-orange-500",
    ring: "hover:ring-orange-200",
  },
  {
    title: "Manpower Services",
    description: "Skilled and unskilled workforce solutions.",
    href: "/services/manpower",
    bookHref: "/book?service=manpower",
    image: "/img/services/1.png",
    icon: <FaUser className="h-5 w-5" />,
    card: "bg-gradient-to-br from-purple-50 via-white to-white",
    panel: "bg-gradient-to-l from-purple-200 via-purple-100/60 to-transparent",
    iconWrap: "text-purple-600 shadow-purple-200/70",
    learn:
      "hover:border-purple-300 hover:text-purple-700 focus-visible:ring-purple-500",
    book: "bg-purple-600 shadow-purple-600/25 hover:bg-purple-700 focus-visible:ring-purple-500",
    ring: "hover:ring-purple-200",
  },
];

const ServicesCards = () => {
  return (
    <section className="w-full px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-screen-2xl grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {services.map((service) => (
          <article
            key={service.title}
            className={`group relative flex flex-col overflow-hidden rounded-3xl border border-white/80 ring-1 ring-slate-900/5 shadow-[0_10px_40px_-12px_rgba(15,23,42,0.15)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_50px_-12px_rgba(15,23,42,0.25)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${service.card} ${service.ring}`}
          >
            {/* Right-side linear gradient behind the image */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-y-0 right-0 w-1/2 ${service.panel}`}
            />

            {/* Top: text left, image right */}
            <div className="relative min-h-50 flex-1 px-6 pb-0 pt-6 sm:min-h-50">
              <div className="relative z-10 w-[60%]">
                <span
                  className={`mb-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-white shadow-lg ring-1 ring-slate-900/5 ${service.iconWrap}`}
                >
                  {service.icon}
                </span>
                <h3 className="text-lg font-bold leading-tight tracking-tight text-slate-900">
                  {service.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                  {service.description}
                </p>
              </div>

              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={service.image}
                alt=""
                aria-hidden="true"
                loading="lazy"
                className="pointer-events-none absolute bottom-0 right-3 h-[85%] max-h-[calc(100%-2.5rem)] w-auto max-w-[42%] object-contain object-bottom drop-shadow-xl transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
              />
            </div>

            {/* Bottom: two pill buttons, always one row */}
            <div className="flex items-center gap-2.5 px-5 pb-5 pt-0">
              <Link
                href={"/Enquiry-form"}
                className={`inline-flex h-11 flex-1 items-center justify-center rounded-full px-4 text-sm font-semibold whitespace-nowrap text-white shadow-lg outline-none transition-all duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.97] ${service.book}`}
              >
                Enquiry Now
              </Link>

              <Link
                href={service.href}
                className={`group/link inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white/80 px-4 text-sm font-semibold whitespace-nowrap text-slate-700 backdrop-blur outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 ${service.learn}`}
              >
                Learn More
                <BsArrowRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover/link:translate-x-1 motion-reduce:transition-none" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default ServicesCards;
