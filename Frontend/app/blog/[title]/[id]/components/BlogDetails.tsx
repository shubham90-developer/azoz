import Image from "next/image";
import Link from "next/link";
import { BsArrowRight } from "react-icons/bs";
import {
  FiArrowLeft,
  FiArrowUpRight,
  FiCalendar,
  FiClock,
} from "react-icons/fi";
import { LuQuote } from "react-icons/lu";

/* ---------- Helpers ---------- */

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// /blog/<title>/<id>
const blogHref = (title: string, id: number | string) =>
  `/blog/${slug(title)}/${id}`;

/* ---------- Data (PLACEHOLDERS: replace with your real post) ---------- */

const post = {
  id: 1,
  category: "Press release",
  title: "We were named among the most trusted facilities partners",
  author: "Admin",
  authorRole: "Editorial team",
  authorBio:
    "Sharing news, milestones and stories from the teams keeping our client sites safe every day.",
  date: "27 Aug 2026",
  readTime: "3 min read",
  image: "/img/blog/1.webp",
  quote:
    "Behind every quiet shift is a team that showed up early. This recognition belongs to every officer and engineer on our sites.",
  quoteBy: "Managing Director",
  description: [
    "Recognition follows a year of integrated security and facilities management mandates across offices and multiple markets. Our teams worked around the clock to keep client sites safe, clean and running smoothly.",
    "The award reflects consistent service quality, fast response times and a workforce that is fully trained and entirely on our own payroll. Clients highlighted our reliability and the way our teams communicate on site.",
    "We will keep investing in training, technology and people so that every site we manage gets the same standard of care, whether it is a single office or a large estate.",
  ],
  tags: ["Security", "Facilities", "Awards", "Company news"],
};

const otherBlogs = [
  {
    id: 2,
    title: "Command centre rollout",
    date: "27 Aug 2026",
    img: "/img/blog/1.webp",
  },
  {
    id: 3,
    title: "Did you know?",
    date: "27 Aug 2026",
    img: "/img/blog/1.webp",
  },
  {
    id: 4,
    title: "How AI-verified alarms cut false call-outs by half",
    date: "20 Aug 2026",
    img: "/img/blog/1.webp",
  },
  {
    id: 5,
    title: "Meet the night shift officers keeping sites safe",
    date: "12 Aug 2026",
    img: "/img/blog/1.webp",
  },
];

/* ---------- Sidebar ---------- */

const Sidebar = () => {
  const [first, ...rest] = otherBlogs.filter((b) => b.id !== post.id);

  return (
    <aside className="flex flex-col gap-6 lg:sticky lg:top-28 lg:self-start">
      {/* Other blogs */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-lg font-bold text-[#0a1f5c]">Other blogs</h2>
          <Link
            href="/blog"
            className="text-xs font-semibold uppercase tracking-widest text-[#0b3fc7] hover:underline"
          >
            View all
          </Link>
        </div>

        {/* Featured one */}
        {first && (
          <Link
            href={blogHref(first.title, first.id)}
            className="group relative mt-4 block aspect-16/10 overflow-hidden rounded-2xl bg-slate-800"
          >
            <Image
              src={first.img}
              alt={first.title}
              fill
              sizes="380px"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-linear-to-t from-slate-950/85 via-slate-900/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
              <div>
                <p className="text-xs text-slate-300">{first.date}</p>
                <h3 className="mt-1 line-clamp-2 text-base font-semibold leading-snug text-white">
                  {first.title}
                </h3>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-400 text-slate-900 transition-transform duration-300 group-hover:rotate-45">
                <FiArrowUpRight size={16} />
              </span>
            </div>
          </Link>
        )}

        {/* The rest */}
        <ul className="mt-3 divide-y divide-slate-100">
          {rest.map((b) => (
            <li key={b.id}>
              <Link
                href={blogHref(b.title, b.id)}
                className="group flex items-center gap-4 py-4"
              >
                <span className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-200">
                  <Image
                    src={b.img}
                    alt=""
                    fill
                    sizes="80px"
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 text-sm font-semibold leading-snug text-slate-800 transition-colors group-hover:text-[#0b3fc7]">
                    {b.title}
                  </span>
                  <span className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
                    <FiCalendar size={12} />
                    {b.date}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Banner with image */}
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
            Talk to our team for a free site visit and quote anywhere in the
            UAE.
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
};

/* ---------- Page ---------- */

const BlogDetails = () => {
  const [lead, ...paragraphs] = post.description;

  return (
    <section className="relative overflow-hidden bg-slate-50 pb-16 pt-10 sm:pb-24 sm:pt-14">
      {/* soft background glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full bg-blue-200/40 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 top-112 h-80 w-80 rounded-full bg-red-200/30 blur-3xl"
      />

      <div className="relative mx-auto max-w-screen-3xl px-5 lg:px-10 2xl:px-25">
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
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4 text-sm text-slate-500">
            <span className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-linear-to-br from-[#0b3fc7] to-sky-500 text-base font-bold text-white">
                {post.author[0]}
              </span>
              <span className="leading-tight">
                <span className="block font-semibold text-slate-900">
                  {post.author}
                </span>
                <span className="block text-xs">{post.authorRole}</span>
              </span>
            </span>
            <span className="flex items-center gap-2">
              <FiCalendar size={16} className="text-[#0b3fc7]" />
              {post.date}
            </span>
            <span className="flex items-center gap-2">
              <FiClock size={16} className="text-[#0b3fc7]" />
              {post.readTime}
            </span>
          </div>
        </div>

        {/* Cover image */}
        <div className="relative mt-10 aspect-video overflow-hidden rounded-4xl bg-slate-200 shadow-2xl shadow-slate-900/10 lg:aspect-21/9">
          <Image
            src={post.image}
            alt={post.title}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </div>

        {/* Content + sidebar */}
        <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_380px]">
          {/* Article */}
          <article className="min-w-0 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
            {/* Lead paragraph */}
            <p className="text-lg font-medium leading-8 text-slate-800 sm:text-xl sm:leading-9">
              {lead}
            </p>

            {/* Pull quote */}
            <blockquote className="relative my-10 overflow-hidden rounded-3xl bg-linear-to-br from-slate-800 to-slate-900 p-8 text-white sm:p-10">
              <div
                aria-hidden
                className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-red-400/25 blur-3xl"
              />
              <LuQuote
                aria-hidden
                className="absolute right-6 top-6 h-20 w-20 text-white/5"
              />
              <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-red-400 text-slate-900">
                <LuQuote className="h-5 w-5" />
              </span>
              <p className="relative mt-6 text-xl font-semibold leading-relaxed sm:text-2xl">
                {post.quote}
              </p>
              <footer className="relative mt-6 flex items-center gap-3 text-sm">
                <span className="h-0.5 w-8 rounded-full bg-red-400" />
                <span className="font-semibold text-slate-200">
                  {post.quoteBy}
                </span>
              </footer>
            </blockquote>

            {/* Description */}
            <div className="space-y-6 text-base leading-8 text-slate-600 sm:text-lg">
              {paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>

            {/* Tags */}
            <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-8">
              <span className="mr-2 text-sm font-semibold text-slate-900">
                Tags:
              </span>
              {post.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-full bg-slate-100 px-4 py-1.5 text-xs font-semibold text-slate-700"
                >
                  {t}
                </span>
              ))}
            </div>

            {/* Author box */}
            <div className="mt-8 flex flex-col gap-5 rounded-2xl bg-slate-50 p-6 sm:flex-row sm:items-center">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-[#0b3fc7] to-sky-500 text-2xl font-bold text-white">
                {post.author[0]}
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                  Written by
                </p>
                <p className="mt-1 text-lg font-bold text-slate-900">
                  {post.author}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  {post.authorBio}
                </p>
              </div>
            </div>

            {/* Back link */}
            <div className="mt-8">
              <Link
                href="/blog"
                className="group inline-flex items-center gap-2 rounded-full bg-slate-800 py-3 pl-5 pr-6 text-sm font-semibold text-white transition-colors hover:bg-[#0b3fc7]"
              >
                <FiArrowLeft
                  size={16}
                  className="transition-transform group-hover:-translate-x-1"
                />
                Back to all blogs
              </Link>
            </div>
          </article>

          {/* Sidebar */}
          <Sidebar />
        </div>
      </div>
    </section>
  );
};

export default BlogDetails;
