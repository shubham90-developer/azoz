"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import {
  FiChevronLeft,
  FiChevronRight,
  FiMaximize2,
  FiX,
} from "react-icons/fi";

/* ---------- Data (PLACEHOLDERS: replace with your real images) ---------- */

type Item = {
  id: number;
  title: string;
  category: string;
  src: string;
  ratio: string; // gives the masonry its mixed heights
};

const ITEMS: Item[] = [
  {
    id: 1,
    title: "Solid operable partition",
    category: "Offices",
    src: "/img/gallery/1.webp",
    ratio: "aspect-4/5",
  },
  {
    id: 2,
    title: "Acoustic sliding wall",
    category: "Hotels",
    src: "/img/gallery/2.webp",
    ratio: "aspect-square",
  },
  {
    id: 3,
    title: "Conference room divider",
    category: "Offices",
    src: "/img/gallery/3.webp",
    ratio: "aspect-4/3",
  },
  {
    id: 4,
    title: "Banquet hall partition",
    category: "Halls",
    src: "/img/gallery/4.webp",
    ratio: "aspect-3/4",
  },
  {
    id: 5,
    title: "Glass operable wall",
    category: "Offices",
    src: "/img/gallery/5.webp",
    ratio: "aspect-4/3",
  },
  {
    id: 6,
    title: "Ballroom walls",
    category: "Hotels",
    src: "/img/gallery/6.webp",
    ratio: "aspect-4/5",
  },
  {
    id: 7,
    title: "Classroom divider",
    category: "Schools",
    src: "/img/gallery/7.webp",
    ratio: "aspect-square",
  },
  {
    id: 8,
    title: "Exhibition hall walls",
    category: "Halls",
    src: "/img/gallery/8.webp",
    ratio: "aspect-4/3",
  },
  {
    id: 9,
    title: "Training room partition",
    category: "Schools",
    src: "/img/gallery/9.webp",
    ratio: "aspect-3/4",
  },
  {
    id: 10,
    title: "Meeting room wall",
    category: "Offices",
    src: "/img/gallery/10.webp",
    ratio: "aspect-4/3",
  },
  {
    id: 11,
    title: "Hotel function room",
    category: "Hotels",
    src: "/img/gallery/11.webp",
    ratio: "aspect-4/5",
  },
  {
    id: 12,
    title: "Community hall divider",
    category: "Halls",
    src: "/img/gallery/12.webp",
    ratio: "aspect-square",
  },
];

const CATEGORIES = [
  "All",
  ...Array.from(new Set(ITEMS.map((i) => i.category))),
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
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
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
  const [category, setCategory] = useState("All");
  const [active, setActive] = useState<number | null>(null);

  const visible =
    category === "All" ? ITEMS : ITEMS.filter((i) => i.category === category);

  const pick = (c: string) => {
    setCategory(c);
    setActive(null);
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
              Browse photos from recent installations across offices, hotels,
              halls and schools.
            </p>
          </div>
        </div>

        {/* Filter tabs */}
        <div
          role="tablist"
          aria-label="Gallery categories"
          className="mt-10 flex flex-wrap justify-start gap-2"
        >
          {CATEGORIES.map((c) => (
            <button
              key={c}
              role="tab"
              type="button"
              aria-selected={c === category}
              onClick={() => pick(c)}
              className={`rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors ${
                c === category
                  ? "border-[#1a2d5e] bg-[#1a2d5e] text-white shadow-lg shadow-blue-900/20"
                  : "border-slate-200 bg-white text-slate-600 hover:border-red-500 hover:text-red-500"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Masonry grid */}
        <div className="mt-12 columns-1 gap-4 sm:columns-2 sm:gap-5 lg:columns-3 xl:columns-4">
          {visible.map((item, i) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Open ${item.title}`}
              onClick={() => setActive(i)}
              className={`group relative mb-4 block w-full break-inside-avoid overflow-hidden rounded-3xl bg-slate-200 shadow-sm outline-none transition duration-500 hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-900/20 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 sm:mb-5 ${item.ratio}`}
            >
              <Image
                src={item.src}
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

      {active !== null && (
        <Lightbox
          items={visible}
          index={active}
          onClose={() => setActive(null)}
          onChange={setActive}
        />
      )}
    </section>
  );
};

export default Gallery;
