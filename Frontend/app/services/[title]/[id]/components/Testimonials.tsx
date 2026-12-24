"use client";

import { useGetTestimonialsQuery } from "@/store/testimonialsApi";
import type { Localized } from "@/store/bannerApi";
import { useLang } from "@/store/useLang";

import { useEffect, useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import { LuArrowLeft, LuArrowRight, LuQuote, LuStar } from "react-icons/lu";

import "swiper/css";
import "swiper/css/pagination";

const arrowBtn =
  "flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0a1f5c] shadow-sm transition hover:border-[#0a1f5c] hover:bg-[#0a1f5c] hover:text-red-400";

type Testimonial = {
  id: string;
  quote: string;
  name: string;
  role: string;
  rating: number;
};

const Card = ({ t }: { t: Testimonial }) => (
  <figure className="flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-900/10">
    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0a1f5c] text-red-400">
      <LuQuote className="h-5 w-5" />
    </span>

    <div className="mt-5 flex gap-1" aria-label={`${t.rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, s) => (
        <LuStar
          key={s}
          className={`h-4 w-4 ${
            s < t.rating ? "fill-red-400 text-red-400" : "text-slate-200"
          }`}
        />
      ))}
    </div>

    <blockquote className="mt-4 flex-1 leading-relaxed text-slate-600">
      {t.quote}
    </blockquote>

    <figcaption className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-5">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-linear-to-br from-blue-600 to-indigo-600 text-sm font-bold text-white">
        {t.name[0]}
      </span>
      <span>
        <span className="block text-sm font-semibold text-slate-900">
          {t.name}
        </span>
        <span className="block text-xs text-slate-500">{t.role}</span>
      </span>
    </figcaption>
  </figure>
);

const Testimonials = () => {
  const lang = useLang();
  const { data, isLoading, isError } = useGetTestimonialsQuery();
  const tr = (value?: Localized) =>
    value?.[lang] || value?.en || value?.ar || "";
  const testimonials: Testimonial[] = (data ?? []).map((item) => ({
    id: item._id,
    quote: tr(item.quote),
    name: tr(item.clientName),
    role: [tr(item.role), tr(item.company), tr(item.city)]
      .filter(Boolean)
      .join(", "),
    rating: item.rating,
  }));
  const swiper = useRef<SwiperType | null>(null);
  const [mounted, setMounted] = useState(false);

  // Swiper (autoplay/loop) only runs in the browser, after hydration
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  return (
    <section className="relative overflow-hidden bg-slate-50 py-16 sm:py-24">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-blue-200/40 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* heading + arrows */}
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-slate-800 sm:text-sm">
              <span className="h-0.5 w-8 rounded-full bg-red-400" />
              Testimonials
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-4xl">
              What our clients say
            </h2>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              disabled={testimonials.length < 2}
              aria-label="Previous"
              onClick={() => swiper.current?.slidePrev()}
              className={arrowBtn}
            >
              <LuArrowLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              disabled={testimonials.length < 2}
              aria-label="Next"
              onClick={() => swiper.current?.slideNext()}
              className={arrowBtn}
            >
              <LuArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* slider */}
        {!testimonials.length ? (
          <p
            role={isError ? "alert" : "status"}
            className="py-6 text-center text-sm text-slate-500"
          >
            {isLoading
              ? lang === "ar"
                ? "جارٍ التحميل…"
                : "Loading testimonials…"
              : isError
                ? lang === "ar"
                  ? "تعذر تحميل المحتوى."
                  : "Unable to load testimonials."
                : lang === "ar"
                  ? "لا توجد بيانات متاحة."
                  : "No testimonials available."}
          </p>
        ) : mounted ? (
          <Swiper
            key={`${lang}-${testimonials.map((item) => item.id).join(",")}`}
            dir={lang === "ar" ? "rtl" : "ltr"}
            modules={[Autoplay, Pagination]}
            onSwiper={(s) => (swiper.current = s)}
            loop={testimonials.length > 3}
            grabCursor
            spaceBetween={24}
            slidesPerView={1}
            breakpoints={{
              768: { slidesPerView: 2 },
              1024: { slidesPerView: 3 },
            }}
            autoplay={
              testimonials.length > 1
                ? {
                    delay: 4500,
                    disableOnInteraction: false,
                    pauseOnMouseEnter: true,
                  }
                : false
            }
            pagination={{ clickable: true }}
            className="mt-12! pb-14! pt-3!"
            style={
              {
                "--swiper-pagination-color": "#0a1f5c",
                "--swiper-pagination-bullet-inactive-color": "#94a3b8",
              } as React.CSSProperties
            }
          >
            {testimonials.map((t) => (
              <SwiperSlide key={t.id} className="h-auto!">
                <Card t={t} />
              </SwiperSlide>
            ))}
          </Swiper>
        ) : (
          // static server-rendered fallback (same layout, no Swiper)
          <div className="mt-12 grid gap-6 pb-14 pt-3 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.slice(0, 3).map((t, i) => (
              <div
                key={t.id}
                className={
                  i === 0 ? "" : i === 1 ? "hidden md:block" : "hidden lg:block"
                }
              >
                <Card t={t} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default Testimonials;
