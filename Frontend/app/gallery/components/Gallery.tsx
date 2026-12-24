"use client";

import { useGetGalleryQuery } from "@/store/galleryApi";
import type { Localized } from "@/store/bannerApi";
import { useLang } from "@/store/useLang";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import {
  FiChevronLeft,
  FiChevronRight,
  FiMaximize2,
  FiX,
} from "react-icons/fi";

/* The masonry ratios are presentation only, not database content. */
type Item = {
  id: string;
  title: string;
  category: string;
  categoryKey: string;
  src: string;
  ratio: string;
};
const RATIOS = [
  "aspect-4/5",
  "aspect-square",
  "aspect-4/3",
  "aspect-3/4",
  "aspect-4/3",
];

/* ---------- Lightbox ---------- */

const Lightbox = ({
  items,
  index,
  onClose,
  onChange,
}: {
  items: Item[];
  index: number;
  onClose: () => void;
  onChange: (next: number) => void;
}) => {
  const item = items[index];
  const prev = useCallback(
    () => onChange((index - 1 + items.length) % items.length),
    [index, items.length, onChange],
  );
  const next = useCallback(
    () => onChange((index + 1) % items.length),
    [index, items.length, onChange],
  );

  // Keyboard: Esc closes, arrows navigate. Page scroll is locked while open.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose, prev, next]);

  const navBtn =
    "absolute top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-red-500";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      className="fixed inset-0 z-100 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm sm:p-8"
      onClick={onClose}
    >
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute right-4 top-4 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-red-500 sm:right-8 sm:top-8"
      >
        <FiX size={22} />
      </button>

      {items.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous image"
            onClick={(e) => {
              e.stopPropagation();
              prev();
            }}
            className={`${navBtn} left-3 sm:left-8`}
          >
            <FiChevronLeft size={24} />
          </button>
          <button
            type="button"
            aria-label="Next image"
            onClick={(e) => {
              e.stopPropagation();
              next();
            }}
            className={`${navBtn} right-3 sm:right-8`}
          >
            <FiChevronRight size={24} />
          </button>
        </>
      )}

      <figure
        className="flex max-h-full w-full max-w-5xl flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-[70vh] w-full">
          <Image
            key={item.src}
            src={item.src}
            unoptimized
            alt={item.title}
            fill
            priority
            sizes="(min-width: 1024px) 64rem, 100vw"
            className="rounded-2xl object-contain"
          />
        </div>
        <figcaption className="mt-5 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-red-400">
            {item.category}
          </p>
          <p className="mt-1 text-lg font-semibold text-white">{item.title}</p>
          <p className="mt-1 text-sm text-slate-400">
            {index + 1} / {items.length}
          </p>
        </figcaption>
      </figure>
    </div>
  );
};

/* ---------- Page ---------- */

const Gallery = () => {
  const lang = useLang();
  const { data, isLoading, isError } = useGetGalleryQuery();
  const tr = (value?: Localized) =>
    value?.[lang] || value?.en || value?.ar || "";
  const items: Item[] = (data ?? [])
    .filter((item) => Boolean(item.image?.url))
    .map((item, i) => ({
      id: item._id,
      title: tr(item.title),
      category: tr(item.category),
      categoryKey: item.category.en || item.category.ar,
      src: item.image.url,
      ratio: RATIOS[i % RATIOS.length],
    }));
  const categories = Array.from(
    new Map(items.map((item) => [item.categoryKey, item.category])).entries(),
  );
  const [selectedCategory, setCategory] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const category = categories.some(([key]) => key === selectedCategory)
    ? selectedCategory
    : null;
  const visible =
    category === null
      ? items
      : items.filter((item) => item.categoryKey === category);
  const active = visible.findIndex((item) => item.id === activeId);
  const tabs: { key: string | null; label: string }[] = [
    { key: null, label: lang === "ar" ? "الكل" : "All" },
    ...categories.map(([key, label]) => ({ key, label })),
  ];
  const pick = (key: string | null) => {
    setCategory(key);
    setActiveId(null);
  };

  return (
    <section className="relative overflow-hidden bg-slate-50 py-16 sm:py-24">
      {/* soft background glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full bg-blue-300/30 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-red-200/40 blur-3xl"
      />

      <div className="relative mx-auto max-w-screen-3xl px-5 lg:px-10 2xl:px-25">
        {/* Header */}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-red-400 sm:text-sm">
              <span className="h-0.5 w-8 rounded-full bg-red-400" />
              Gallery
              <span className="h-0.5 w-8 rounded-full bg-red-400" />
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
              A closer look at our finished work
            </h2>
            <p className="mt-3 text-sm text-slate-500">
              {lang === "ar"
                ? "تصفح صور مشاريعنا وتركيباتنا."
                : "Browse photos from our installations."}
            </p>
          </div>
        </div>

        {/* Filter tabs */}
        <div
          role="tablist"
          aria-label="Gallery categories"
          className="mt-10 flex flex-wrap justify-start gap-2"
        >
          {tabs.map(({ key, label }) => (
            <button
              key={key === null ? "all-tab" : `category-${key}`}
              role="tab"
              type="button"
              aria-selected={key === category}
              onClick={() => pick(key)}
              className={`rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors ${
                key === category
                  ? "border-[#1a2d5e] bg-[#1a2d5e] text-white shadow-lg shadow-blue-900/20"
                  : "border-slate-200 bg-white text-slate-600 hover:border-red-500 hover:text-red-500"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {!visible.length && (
          <p
            role={isError ? "alert" : "status"}
            className="py-6 text-center text-sm text-slate-500"
          >
            {isLoading
              ? lang === "ar"
                ? "جارٍ التحميل…"
                : "Loading gallery…"
              : isError
                ? lang === "ar"
                  ? "تعذر تحميل المحتوى."
                  : "Unable to load gallery."
                : lang === "ar"
                  ? "لا توجد بيانات متاحة."
                  : "No gallery images available."}
          </p>
        )}
        {/* Masonry grid */}
        <div className="mt-12 columns-1 gap-4 sm:columns-2 sm:gap-5 lg:columns-3 xl:columns-4">
          {visible.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Open ${item.title}`}
              onClick={() => setActiveId(item.id)}
              className={`group relative mb-4 block w-full break-inside-avoid overflow-hidden rounded-3xl bg-slate-200 shadow-sm outline-none transition duration-500 hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-900/20 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 sm:mb-5 ${item.ratio}`}
            >
              <Image
                src={item.src}
                unoptimized
                alt={item.title}
                fill
                sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
              />

              {/* hover overlay */}
              <div className="absolute inset-0 bg-linear-to-t from-[#0a1f5c]/90 via-[#0a1f5c]/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

              <span className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-red-500 text-white opacity-0 shadow-lg transition-all duration-300 group-hover:opacity-100 sm:-translate-y-2 sm:group-hover:translate-y-0">
                <FiMaximize2 size={16} />
              </span>

              <span className="absolute inset-x-0 bottom-0 p-5 text-left opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <span className="block text-[10px] font-semibold uppercase tracking-widest text-red-300">
                  {item.category}
                </span>
                <span className="mt-1 block text-sm font-semibold text-white">
                  {item.title}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>

      {active >= 0 && (
        <Lightbox
          items={visible}
          index={active}
          onClose={() => setActiveId(null)}
          onChange={(next) => setActiveId(visible[next]?.id ?? null)}
        />
      )}
    </section>
  );
};

export default Gallery;
