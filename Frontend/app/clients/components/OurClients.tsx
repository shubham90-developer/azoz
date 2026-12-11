"use client";

import Image from "next/image";
import { useGetTrustedClientsQuery } from "@/store/trustedClientsApi";
import { useLang } from "@/store/useLang";

const OurClients = () => {
  const lang = useLang();

  const { data, isLoading, isError, refetch } = useGetTrustedClientsQuery();

  const logos = data?.logos ?? [];

  const content = {
    en: {
      label: "Our Clients",
      title: "Our Global Clients",
      description:
        "Our global clients represent trust, quality, and long-term partnerships built through innovative design, reliable service, and successful project delivery across multiple regions worldwide.",
      error: "Unable to load clients.",
      retry: "Try again",
      empty: "No clients available.",
      client: "Client",
    },
    ar: {
      label: "عملاؤنا",
      title: "عملاؤنا حول العالم",
      description:
        "يمثل عملاؤنا حول العالم الثقة والجودة والشراكات طويلة الأمد التي بنيت من خلال التصميم المبتكر والخدمات الموثوقة والتنفيذ الناجح للمشاريع في مختلف أنحاء العالم.",
      error: "تعذر تحميل العملاء.",
      retry: "حاول مرة أخرى",
      empty: "لا يوجد عملاء متاحون.",
      client: "عميل",
    },
  };

  const t = content[lang];

  return (
    <section
      aria-label={t.label}
      dir={lang === "ar" ? "rtl" : "ltr"}
      className="w-full bg-slate-50 py-16 text-slate-800 sm:py-20"
    >
      <div className="mx-auto max-w-screen-3xl px-4 sm:px-6 lg:px-10 2xl:px-25">
        {/* Header */}
        <div className="mb-10 flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
          <div className="max-w-xl">
            <p className="flex items-center gap-3 text-xs font-semibold text-slate-800 sm:text-sm">
              <span className="h-0.5 w-8 rounded-full bg-red-400" />

              {data?.trustedLabel?.[lang] || t.label}
            </p>

            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
              {t.title}
            </h2>
          </div>

          <div className="lg:w-[34%] lg:border-s lg:border-slate-300 lg:ps-10">
            <p className="text-sm leading-relaxed text-slate-600">
              {t.description}
            </p>
          </div>
        </div>

        {/* Loading skeleton */}
        {isLoading && (
          <ul
            aria-busy="true"
            className="grid grid-cols-2 gap-3 pb-10 pt-2 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5"
          >
            {Array.from({ length: 10 }).map((_, index) => (
              <li
                key={index}
                className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-slate-200 sm:h-28"
              />
            ))}
          </ul>
        )}

        {/* Error state */}
        {isError && (
          <div className="py-10 text-center">
            <p className="text-sm text-red-500">{t.error}</p>

            <button
              type="button"
              onClick={() => refetch()}
              className="mt-3 rounded-lg bg-[#0a1f5c] px-5 py-2 text-sm text-white"
            >
              {t.retry}
            </button>
          </div>
        )}

        {/* Empty state */}
        {!isLoading && !isError && logos.length === 0 && (
          <p className="py-10 text-center text-sm text-slate-500">{t.empty}</p>
        )}

        {/* Dynamic logo grid */}
        {!isLoading && !isError && logos.length > 0 && (
          <ul className="grid grid-cols-2 gap-3 pb-10 pt-2 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
            {logos.map((logo, index) => (
              <li
                key={logo.publicId || `${logo.url}-${index}`}
                className="flex h-24 items-center justify-center rounded-2xl border border-slate-200 bg-white p-4 transition duration-300 hover:-translate-y-1 hover:border-[#0b3fc7]/30 hover:shadow-lg hover:shadow-blue-900/10 sm:h-28"
              >
                <Image
                  src={logo.url}
                  alt={`${t.client} ${index + 1}`}
                  width={200}
                  height={80}
                  className="h-full w-auto max-w-full object-contain"
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};

export default OurClients;
