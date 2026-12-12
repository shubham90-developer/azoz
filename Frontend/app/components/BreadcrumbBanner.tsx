import React from "react";
import Image from "next/image";
import Link from "next/link";

export type Crumb = { label: string; href?: string };

export type BreadcrumbBannerProps = {
  /** Small label next to the line, e.g. "Contact Us" */
  eyebrow?: string;
  /** Main heading (white) */
  title: string;
  /** Optional second heading line in a lighter slate */
  accent?: string;
  /** Optional short paragraph under the heading */
  description?: string;
  /** Breadcrumb trail. Last item is the current page. */
  breadcrumb: Crumb[];
  /** Background image path from /public */
  image?: string;
  /** Optional call to action button */
  cta?: { label: string; href: string };
};

const ArrowRight = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-4 w-4"
    aria-hidden="true"
  >
    <path d="M5 12h14" />
    <path d="m13 6 6 6-6 6" />
  </svg>
);

const BreadcrumbBanner = ({
  eyebrow,
  title,
  accent,
  description,
  breadcrumb,
  image = "/img/banner/breadcrumb.jpg",
  cta,
}: BreadcrumbBannerProps) => {
  return (
    <section className="relative isolate flex min-h-80 w-full items-center overflow-hidden bg-slate-900 text-white md:min-h-105">
      {/* Background image */}
      <Image
        src={image}
        alt=""
        fill
        priority
        unoptimized={image.startsWith("http")}
        sizes="100vw"
        className="-z-20 object-cover object-[75%_center] md:object-right"
      />

      {/* Overlays */}
      <div className="absolute inset-0 -z-10 bg-slate-900/40" />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-slate-950/95 via-slate-900/70 to-transparent md:via-slate-900/55" />

      <div className="mx-auto w-full max-w-screen-3xl px-4 sm:px-6 lg:px-10 2xl:px-25">
        <div className="max-w-xl">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="text-xs text-white/80">
            <ol className="flex flex-wrap items-center gap-2">
              {breadcrumb.map((item, i) => {
                const last = i === breadcrumb.length - 1;
                return (
                  <li
                    key={`${item.label}-${i}`}
                    className="flex items-center gap-2"
                  >
                    {last || !item.href ? (
                      <span
                        aria-current={last ? "page" : undefined}
                        className={last ? "font-medium text-white" : undefined}
                      >
                        {item.label}
                      </span>
                    ) : (
                      <Link
                        href={item.href}
                        className="transition-colors hover:text-white"
                      >
                        {item.label}
                      </Link>
                    )}
                    {!last && <span aria-hidden="true">/</span>}
                  </li>
                );
              })}
            </ol>
          </nav>

          {/* Eyebrow */}
          {eyebrow && (
            <div className="mt-10 flex items-center gap-4">
              <span className="h-px w-8 bg-white/80" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em]">
                {eyebrow}
              </span>
            </div>
          )}

          {/* Heading */}
          <h1 className="mt-2 text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
            {title}
            {accent && <span className="block text-slate-300">{accent}</span>}
          </h1>

          {description && (
            <p className="mt-5 max-w-lg text-sm leading-relaxed text-white/80">
              {description}
            </p>
          )}

          {cta && (
            <Link
              href={cta.href}
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-white px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-900 transition-colors hover:bg-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
            >
              {cta.label}
              <ArrowRight />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
};

export default BreadcrumbBanner;
