"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { BsArrowRight } from "react-icons/bs";
import { FiArrowRight, FiCheck } from "react-icons/fi";

// PLACEHOLDERS: replace all text and image paths with your real data
const CURRENT_ID = "01";

const allProjects = [
  { id: "01", title: "Solid Operable Partitions", img: "/img/projects/1.webp" },
  {
    id: "02",
    title: "Acoustic Sliding Partition",
    img: "/img/projects/2.webp",
  },
  { id: "03", title: "Countries We Export", img: "/img/projects/3.webp" },
  { id: "04", title: "Sanitary & Flooring Work", img: "/img/projects/4.webp" },
  {
    id: "05",
    title: "Architecture- Urban Living",
    img: "/img/projects/5.webp",
  },
  { id: "06", title: "Exterior Home Design", img: "/img/projects/6.webp" },
  { id: "07", title: "Office Glass Partitions", img: "/img/projects/7.webp" },
  { id: "08", title: "Banquet Hall Dividers", img: "/img/projects/8.webp" },
  { id: "09", title: "Hotel Ballroom Walls", img: "/img/projects/9.webp" },
];

const project = {
  name: "Solid Operable Partitions",
  tabs: [
    {
      key: "100mm",
      overview: [
        "Our 100mm operable wall is a slim, strong system designed for spaces where every centimetre counts.",
        "Each panel moves on a top-hung track, so rooms can be divided or opened up in seconds.",
      ],
      features: [
        "Top-hung track system",
        "Aluminium frame",
        "Magnetic seals",
        "Soft-touch locking",
        "Custom finishes",
        "Easy maintenance",
      ],
      specs: [
        ["Panel thickness", "100 mm"],
        ["Panel width", "1200 mm"],
        ["Max height", "4000 mm"],
        ["Acoustic rating", "Up to 48 dB"],
        ["Frame", "Aluminium"],
        ["Finish", "Laminate, fabric, veneer"],
        ["Track", "Top-hung"],
        ["Warranty", "5 years"],
      ],
      applications: ["Offices", "Meeting rooms", "Classrooms", "Showrooms"],
      images: [1, 2, 3, 4, 5].map((n) => `/img/projects/${n}.webp`),
    },
    {
      key: "110mm",
      overview: [
        "The 110mm system adds extra insulation and a heavier core for stronger sound control.",
        "It is built for large halls where privacy and acoustics matter most.",
      ],
      features: [
        "Double-seal system",
        "Heavy-duty track",
        "Extra insulation",
        "Motorised option",
        "Custom finishes",
        "Easy maintenance",
      ],
      specs: [
        ["Panel thickness", "110 mm"],
        ["Panel width", "1200 mm"],
        ["Max height", "6000 mm"],
        ["Acoustic rating", "Up to 52 dB"],
        ["Frame", "Steel + aluminium"],
        ["Finish", "Laminate, fabric, veneer"],
        ["Track", "Heavy-duty top-hung"],
        ["Warranty", "5 years"],
      ],
      applications: [
        "Banquet halls",
        "Ballrooms",
        "Hotels",
        "Conference centres",
      ],
      images: [1, 2, 3, 4, 5].map((n) => `/img/projects/${n}.webp`),
    },
  ],
};

type Tab = (typeof project.tabs)[number];

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/* ---------- Images ---------- */

const Gallery = ({ images, alt }: { images: string[]; alt: string }) => {
  const [current, setCurrent] = useState(0);

  return (
    <div className="space-y-3">
      <div className="relative aspect-video overflow-hidden rounded-3xl bg-slate-200">
        <Image
          src={images[current]}
          alt={`${alt} ${current + 1}`}
          fill
          priority
          sizes="(min-width: 1024px) 66vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="grid grid-cols-5 gap-3">
        {images.map((src, i) => (
          <button
            key={src}
            type="button"
            aria-label={`Show image ${i + 1}`}
            onClick={() => setCurrent(i)}
            className={`relative aspect-4/3 overflow-hidden rounded-xl bg-slate-200 ring-offset-2 transition ${
              i === current
                ? "ring-2 ring-[#0b3fc7]"
                : "opacity-70 hover:opacity-100"
            }`}
          >
            <Image
              src={src}
              alt=""
              fill
              sizes="150px"
              className="object-cover"
            />
          </button>
        ))}
      </div>
    </div>
  );
};

/* ---------- Details ---------- */

const Block = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <div>
    <h3 className="text-lg font-bold text-[#0a1f5c]">{title}</h3>
    <div className="mt-3">{children}</div>
  </div>
);

const Details = ({ tab }: { tab: Tab }) => (
  <div className="space-y-8 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
    <Block title="Overview">
      <div className="space-y-3 text-sm leading-relaxed text-slate-600">
        {tab.overview.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
    </Block>

    <Block title="Key features">
      <ul className="grid gap-3 sm:grid-cols-2">
        {tab.features.map((f) => (
          <li
            key={f}
            className="flex items-center gap-3 text-sm text-slate-700"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0b3fc7]/10 text-[#0b3fc7]">
              <FiCheck size={14} />
            </span>
            {f}
          </li>
        ))}
      </ul>
    </Block>

    <Block title="Technical specifications">
      <dl className="overflow-hidden rounded-2xl border border-slate-200 text-sm">
        {tab.specs.map(([label, value]) => (
          <div
            key={label}
            className="flex justify-between gap-4 px-5 py-3 even:bg-slate-50"
          >
            <dt className="text-slate-500">{label}</dt>
            <dd className="text-right font-semibold text-slate-900">{value}</dd>
          </div>
        ))}
      </dl>
    </Block>

    <Block title="Applications">
      <div className="flex flex-wrap gap-2">
        {tab.applications.map((a) => (
          <span
            key={a}
            className="rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-xs font-semibold text-slate-700"
          >
            {a}
          </span>
        ))}
      </div>
    </Block>
  </div>
);

/* ---------- Sidebar ---------- */

const Sidebar = () => (
  <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
    {/* Other projects */}
    <div className="rounded-3xl border border-slate-200 bg-white p-5">
      <h3 className="text-lg font-bold text-[#0a1f5c]">Other Projects</h3>
      <ul className="mt-4 space-y-2">
        {allProjects
          .filter((p) => p.id !== CURRENT_ID)
          .map((p) => (
            <li key={p.id}>
              <Link
                href={`/projects/${slug(p.title)}/${p.id}`}
                className="group flex items-center gap-3 rounded-2xl p-2 transition-colors hover:bg-slate-50"
              >
                <span className="relative h-14 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-200">
                  <Image
                    src={p.img}
                    alt=""
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </span>
                <span className="flex-1 text-sm font-semibold leading-snug text-slate-800 group-hover:text-[#0b3fc7]">
                  {p.title}
                </span>
                <FiArrowRight
                  size={16}
                  className="shrink-0 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-[#0b3fc7]"
                />
              </Link>
            </li>
          ))}
      </ul>
    </div>

    {/* Banner */}
    <div className="group relative flex min-h-80 items-end overflow-hidden rounded-3xl bg-slate-800">
      <Image
        src="/img/breadcrumb/1.png"
        alt=""
        fill
        sizes="380px"
        className="object-cover transition-transform duration-700 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-linear-to-t from-slate-950/95 via-slate-900/60 to-slate-900/20" />

      <div className="relative p-7">
        <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-white backdrop-blur">
          Free quote
        </span>
        <h3 className="mt-4 text-2xl font-extrabold leading-tight text-white">
          A safer, smarter tomorrow together.
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-slate-300">
          Talk to our team for a free site visit and quote anywhere in the UAE.
        </p>
        <Link
          href="/contact"
          className="inline-flex items-center mt-5 text-white justify-center gap-3 rounded-full border border-white/30 px-6 py-3 text-sm font-semibold transition-colors hover:bg-white hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          Get a Free Quote
          <BsArrowRight aria-hidden="true" />
        </Link>
      </div>
    </div>
  </aside>
);

/* ---------- Page ---------- */

const ProjectsDetails = () => {
  const [active, setActive] = useState(0);
  const tab = project.tabs[active];

  return (
    <section className="bg-slate-50 py-12 sm:py-16">
      <div className="mx-auto max-w-screen-3xl px-5 lg:px-10 2xl:px-25">
        {/* Header: project name + type */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-slate-800">
              <span className="h-0.5 w-8 rounded-full bg-red-500" />
              Project
            </p>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-5xl">
              {project.name}
            </h1>
          </div>

          <div
            role="tablist"
            aria-label="Project type"
            className="inline-flex w-fit rounded-full border border-slate-200 bg-white p-1 shadow-sm"
          >
            {project.tabs.map((t, i) => (
              <button
                key={t.key}
                role="tab"
                type="button"
                aria-selected={i === active}
                onClick={() => setActive(i)}
                className={`rounded-full px-6 py-2.5 text-sm font-semibold transition-colors ${
                  i === active
                    ? "bg-slate-800 text-white"
                    : "text-slate-600 hover:text-[#0b3fc7]"
                }`}
              >
                {t.key}
              </button>
            ))}
          </div>
        </div>

        {/* Main + sidebar */}
        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_340px] xl:grid-cols-[1fr_380px]">
          <div className="min-w-0 space-y-8">
            {/* key resets the selected image when the tab changes */}
            <Gallery
              key={tab.key}
              images={tab.images}
              alt={`${project.name} ${tab.key}`}
            />
            <Details tab={tab} />
          </div>

          <Sidebar />
        </div>
      </div>
    </section>
  );
};

export default ProjectsDetails;
