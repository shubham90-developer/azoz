"use client";

import { useGetAppointmentBannerQuery } from "@/store/appointmentBannerApi";
import type { Localized } from "@/store/bannerApi";
import { useLang } from "@/store/useLang";

import React from "react";
import Image from "next/image";
import ThemeBtnOne from "../components/ThemeBtn";
import { FiArrowRight } from "react-icons/fi";

const ctaClass =
  "w-xs bg-slate-800 font-serif font-semibold text-nowrap text-white shadow-lg shadow-amber-400/30 transition-all hover:-translate-y-0.5 hover:bg-red-500";

const Banner = () => {
  const lang = useLang();
  const { data, isLoading, isError } = useGetAppointmentBannerQuery();
  const tr = (value?: Localized) =>
    value?.[lang] || value?.en || value?.ar || "";
  return (
    <section className="w-full bg-slate-50 px-4 py-2 sm:px-6 sm:py-8 lg:px-8">
      <div className="relative mx-auto flex max-w-screen-2xl flex-col overflow-hidden rounded-xl bg-linear-to-r from-[#0a2656] via-[#0d3070] to-[#12408c] shadow-lg md:min-h-50 md:flex-row md:items-stretch">
        {/* Left: headline */}
        <div className="relative z-20 flex flex-col justify-center gap-3 px-6 pt-8 md:w-[38%] md:py-8 md:pl-10 md:pr-4">
          {!data && (
            <p
              role={isError ? "alert" : "status"}
              className="py-6 text-center text-sm text-white/75"
            >
              {isLoading
                ? lang === "ar"
                  ? "جارٍ التحميل…"
                  : "Loading content…"
                : isError
                  ? lang === "ar"
                    ? "تعذر تحميل المحتوى."
                    : "Unable to load banner."
                  : lang === "ar"
                    ? "لا توجد بيانات متاحة."
                    : "No banner information available."}
            </p>
          )}
          <h2 className="text-2xl font-bold leading-tight text-white sm:text-3xl">
            {tr(data?.title)}
          </h2>
          <p className="text-sm leading-relaxed text-white/75 sm:text-base">
            {tr(data?.description)}
          </p>
        </div>

        {/* Middle: quote CTA (sits on top of the image) */}
        <div className="relative z-20 flex flex-col justify-center gap-4 px-6 py-6 md:w-[30%] md:px-4 md:py-8">
          <p className="text-lg font-semibold leading-snug text-white sm:text-xl">
            {lang === "ar" ? "حدد موعدك" : "Book Your Schedule"}
          </p>

          <ThemeBtnOne
            text={lang === "ar" ? "احجز موعدًا" : "Book An Appointment"}
            url="/contact"
            className={`${ctaClass} px-6 py-3`}
            icon={<FiArrowRight size={18} className="rtl:rotate-180" />}
          />
        </div>

        {/* Image: stacked on mobile, covers middle + right on desktop */}
        <div className="relative z-0 h-56 w-full md:absolute md:inset-y-0 md:right-0 md:h-auto md:w-[72%]">
          {data?.image?.url && (
            <Image
              src={data.image.url}
              unoptimized
              alt="Operable wall partition in a modern interior"
              fill
              sizes="(min-width: 768px) 72vw, 100vw"
              className="object-cover object-right"
              priority
            />
          )}

          {/* Desktop: navy fade from the left edge across the middle section */}
          <div className="pointer-events-none absolute inset-0 hidden bg-linear-to-r from-[#0b2b63] via-[#0b2b63]/75 via-35% to-transparent to-75% md:block" />

          {/* Mobile: fade from the top into the text area */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-linear-to-b from-[#12408c] to-transparent md:hidden" />
        </div>
      </div>
    </section>
  );
};

export default Banner;
