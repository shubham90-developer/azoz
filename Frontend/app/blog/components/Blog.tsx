import Image from "next/image";
import Link from "next/link";
import React from "react";
import { BsArrowUpRight, BsInstagram } from "react-icons/bs";

/* ---------- Helpers ---------- */

// Makes the title URL-safe: "Did you know?" -> "did-you-know"
const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// /blog/<title>/<id>  e.g. /blog/command-centre-rollout/2
const blogHref = (title: string, id: number | string) =>
  `/blog/${slug(title)}/${id}`;

/* ---------- Data (replace with your real posts) ---------- */

const FEATURED = {
  id: 1,
  category: "Press release",
  title: "We were named among the most trusted facilities partners",
  summary:
    "Recognition follows a year of integrated security and FM mandates across offices and multiple markets.",
  date: "27 Aug 2026",
  readTime: "3 min read",
  image: "/img/home-banner/1.png",
};

const SMALL_CARDS = [
  {
    id: 2,
    category: "Company news",
    title: "Command centre rollout",
    summary:
      "Our command centre rollout extends AI-verified alarm response to 40 additional client sites.",
    date: "27 Aug 2026",
    bg: "bg-slate-800",
  },
  {
    id: 3,
    category: "Facts",
    title: "Did you know?",
    summary:
      "We manage millions of square feet of estate, with a workforce entirely on our own payroll.",
    date: "27 Aug 2026",
    bg: "bg-slate-600",
  },
];

const SOCIAL = {
  text: "People, places, possibilities. Behind every quiet shift is a team that showed up early - meet the officers and engineers keeping our sites running.",
  time: "5 months ago",
  href: "#",
};

const BANNER = {
  title: "A safer, smarter tomorrow together.",
  image: "/img/home-banner/1.png",
  href: "#",
};

const POSTS = [
  {
    id: 4,
    category: "Insights",
    title: "How AI-verified alarms cut false call-outs by half",
    summary:
      "A look at the workflow behind faster, more accurate responses across client sites.",
    date: "20 Aug 2026",
    readTime: "4 min read",
    image: "/img/home-banner/1.png",
  },
  {
    id: 5,
    category: "Team",
    title: "Meet the night shift officers keeping sites safe",
    summary:
      "Stories from the people who start work when everyone else is heading home.",
    date: "12 Aug 2026",
    readTime: "5 min read",
    image: "/img/home-banner/1.png",
  },
  {
    id: 6,
    category: "Training",
    title: "Inside our new officer training academy",
    summary:
      "How we prepare new joiners with hands-on drills, first aid and customer service.",
    date: "05 Aug 2026",
    readTime: "3 min read",
    image: "/img/home-banner/1.png",
  },
  {
    id: 7,
    category: "Press release",
    title: "Expanding into three new cities this year",
    summary:
      "New regional offices will bring local teams closer to the clients they serve.",
    date: "28 Jul 2026",
    readTime: "2 min read",
    image: "/img/home-banner/1.png",
  },
  {
    id: 8,
    category: "Insights",
    title: "Five habits of well-run facility teams",
    summary:
      "Simple practices that keep buildings safe, clean and running smoothly.",
    date: "18 Jul 2026",
    readTime: "6 min read",
    image: "/img/home-banner/1.png",
  },
  {
    id: 9,
    category: "Company news",
    title: "Sustainability goals for the year ahead",
    summary: "Our plan to cut energy use and waste across the sites we manage.",
    date: "09 Jul 2026",
    readTime: "4 min read",
    image: "/img/home-banner/1.png",
  },
];

/* ---------- Small pieces ---------- */

const label = "text-[11px] font-semibold uppercase tracking-[0.18em]";

const ArrowCircle = ({ light = false }: { light?: boolean }) => (
  <span
    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-transform duration-300 group-hover:rotate-45 motion-reduce:transition-none ${
      light ? "border-white/60 text-white" : "border-slate-800 text-slate-900"
    }`}
  >
    <BsArrowUpRight className="h-3.5 w-3.5" />
  </span>
);

const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2";

/* ---------- Page ---------- */

const Blog = () => (
  <>
    {/* ===== Highlights (bento) ===== */}
    <section className="bg-white px-4 py-16 sm:px-8">
      <div className="mx-auto max-w-screen-3xl px-4 sm:px-6 lg:px-10 2xl:px-25">
        {/* Header */}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="flex items-center gap-3 text-sm font-semibold text-slate-900">
              <span className="h-0.5 w-10 rounded-full bg-red-500" />
              Keep In Touch
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-4xl lg:text-5xl">
              Latest Updates From Our Team
            </h1>
            <p className="mt-3 text-slate-500">
              The latest news, updates and milestones from across the company.
            </p>
          </div>
        </div>

        {/* Bento grid */}
        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          {/* Left column */}
          <div className="flex flex-col gap-5">
            {/* Featured */}
            <Link
              href={blogHref(FEATURED.title, FEATURED.id)}
              className={`group flex flex-1 flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white sm:flex-row ${focusRing}`}
            >
              <div className="h-56 sm:h-auto sm:w-[45%]">
                <Image
                  src={FEATURED.image}
                  alt={FEATURED.title}
                  width={300}
                  height={300}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col p-6 sm:p-7">
                <p className={`${label} text-slate-500`}>{FEATURED.category}</p>
                <h2 className="mt-4 text-xl font-semibold leading-snug text-slate-900 sm:text-2xl">
                  {FEATURED.title}
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-500">
                  {FEATURED.summary}
                </p>
                <div className="mt-auto flex items-center justify-between pt-6">
                  <p className="text-xs text-slate-500">
                    {FEATURED.date}
                    <span className="mx-2">&middot;</span>
                    {FEATURED.readTime}
                  </p>
                  <ArrowCircle />
                </div>
              </div>
            </Link>

            {/* Social strip */}
            <Link
              href={SOCIAL.href}
              className={`group flex items-center gap-5 rounded-3xl bg-linear-to-r from-slate-800 to-slate-500 p-6 ${focusRing}`}
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
                <BsInstagram className="h-5 w-5" />
              </span>
              <div className="hidden h-14 w-px bg-white/25 sm:block" />
              <div className="min-w-0 flex-1">
                <p className="text-sm leading-relaxed text-white">
                  {SOCIAL.text}
                </p>
                <p className="mt-2 text-xs text-slate-300">{SOCIAL.time}</p>
              </div>
              <ArrowCircle light />
            </Link>
          </div>

          {/* Right column */}
          <div className="flex flex-col gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              {SMALL_CARDS.map((c) => (
                <Link
                  key={c.id}
                  href={blogHref(c.title, c.id)}
                  className={`group flex flex-col rounded-3xl p-6 text-white ${c.bg} ${focusRing}`}
                >
                  <p className={`${label} text-slate-200`}>{c.category}</p>
                  <h2 className="mt-4 text-lg font-semibold">{c.title}</h2>
                  <p className="mt-4 text-sm leading-relaxed text-slate-200">
                    {c.summary}
                  </p>
                  <div className="mt-auto flex items-center justify-between pt-6">
                    <p className="text-xs text-slate-300">{c.date}</p>
                    <ArrowCircle light />
                  </div>
                </Link>
              ))}
            </div>

            {/* Image banner */}
            <Link
              href={BANNER.href}
              className={`group relative flex min-h-55 flex-1 items-end overflow-hidden rounded-3xl ${focusRing}`}
            >
              <Image
                src={BANNER.image}
                alt="img"
                width={300}
                height={300}
                className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/10 to-transparent" />
              <div className="relative p-6">
                <span className="mb-2 block h-0.5 w-6 rounded-full bg-red-500" />
                <p className="max-w-[16rem] text-sm font-semibold text-white">
                  {BANNER.title}
                </p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>

    {/* ===== All posts ===== */}
    <section
      id="all-posts"
      className="bg-linear-to-b from-white to-slate-50 px-4 pb-20 pt-4 sm:px-8"
    >
      <div className="mx-auto max-w-screen-3xl px-4 sm:px-6 lg:px-10 2xl:px-25">
        <p className="flex items-center gap-3 text-sm font-semibold text-slate-900">
          <span className="h-0.5 w-10 rounded-full bg-red-500" />
          More from our team
        </p>
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
          All insights
        </h2>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {POSTS.map((post) => (
            <Link
              key={post.id}
              href={blogHref(post.title, post.id)}
              className={`group flex flex-col overflow-hidden rounded-3xl bg-white p-2 shadow-sm ring-1 ring-slate-200 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:ring-[#0a1f5c]/20 motion-reduce:transition-none ${focusRing}`}
            >
              <div className="relative aspect-16/10 overflow-hidden rounded-2xl">
                <Image
                  src={post.image}
                  alt={post.title}
                  loading="lazy"
                  width={300}
                  height={300}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none"
                />
                <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-800 backdrop-blur">
                  {post.category}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <h3 className="text-lg font-semibold leading-snug text-slate-900">
                  {post.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {post.summary}
                </p>
                <div className="mt-auto flex items-center justify-between pt-5">
                  <p className="text-xs text-slate-500">
                    {post.date}
                    <span className="mx-2">&middot;</span>
                    {post.readTime}
                  </p>
                  <ArrowCircle />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  </>
);

export default Blog;
