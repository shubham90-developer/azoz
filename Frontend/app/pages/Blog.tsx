import Image from "next/image";
import Link from "next/link";
import { FiArrowRight, FiArrowUpRight } from "react-icons/fi";

const featured = {
  tag: "Press Release",
  title: "The Benefits of Operable Wall Systems in Modern Commercial Spaces",
  excerpt:
    "Modern businesses require flexible environments that can adapt to changing needs.",
  date: "27 Nov 2026",
  readTime: "3 min read",
  img: "/img/blog/1.webp",
  href: "/blog/trusted-facilities-partner",
};

const posts = [
  {
    tag: "Company News",
    title: "How Acoustic Partitions Improve Workplace Productivity",
    excerpt:
      "Noise is one of the biggest distractions in modern workplaces. Acoustic partition systems help reduce sound.",
    date: "27 Aug 2026",
    href: "/blog/command-centre-rollout",
  },
  {
    tag: "Facts",
    title: "Top Interior Design Trends Transforming Commercial Spaces",
    excerpt:
      "From sustainable materials to flexible layouts and smart technology integration, commercial interior design is evolving.",
    date: "27 Aug 2026",
    href: "/blog/did-you-know",
  },
  {
    tag: "Insights",
    title: "How Changing Your Thinking Can Change Your Life",
    excerpt: "A fresh perspective on design, work and the spaces we create.",
    img: "/img/blog/2.webp",
    href: "/blog",
  },
];

const Blog = () => (
  <section className="w-full bg-slate-50 py-16 text-slate-800 sm:py-20">
    <div className="mx-auto max-w-screen-3xl px-4 sm:px-6 lg:px-10 2xl:px-25">
      {/* Header */}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-3 text-xs font-semibold sm:text-sm">
            <span className="h-0.5 w-8 rounded-full bg-red-400" />
            Keep In Touch
          </p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
            Latest Updates From Our Team
          </h2>
          <p className="mt-3 text-sm text-slate-500">
            The latest news, updates and milestones from across the company.
          </p>
        </div>

        <Link
          href="/blog"
          className="group inline-flex w-fit items-center gap-3 rounded-full bg-slate-800 px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-white transition-colors hover:bg-red-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-800 focus-visible:ring-offset-2"
        >
          View All Insights
          <FiArrowRight className="transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      {/* Main grid */}
      <div className="mt-10 grid gap-5 lg:grid-cols-2">
        {/* Featured: image background */}
        <Link
          href={`/blog/${featured.title}`}
          className="group relative flex min-h-105 overflow-hidden rounded-3xl bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-800 focus-visible:ring-offset-2 lg:min-h-full"
        >
          <Image
            src={featured.img}
            alt={featured.title}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-linear-to-t from-slate-900/95 via-slate-900/40 to-transparent" />

          <div className="relative mt-auto w-full p-6 text-white sm:p-8">
            <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] backdrop-blur-sm">
              {featured.tag}
            </span>
            <h3 className="mt-4 max-w-lg text-xl font-bold leading-snug sm:text-2xl">
              {featured.title}
            </h3>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-white/80">
              {featured.excerpt}
            </p>
            <div className="mt-6 flex items-center justify-between">
              <span className="text-xs text-white/70">
                {featured.date} &middot; {featured.readTime}
              </span>
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/70 transition-colors group-hover:bg-white group-hover:text-slate-800">
                <FiArrowUpRight size={18} />
              </span>
            </div>
          </div>
        </Link>

        {/* Numbered list */}
        <ul className="flex flex-col divide-y divide-slate-200 overflow-hidden rounded-3xl border border-slate-200 bg-white">
          {posts.map((post, i) => (
            <li key={post.href} className="flex-1">
              <Link
                href={post.href}
                className="group flex h-full items-start gap-5 p-5 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:bg-slate-50 sm:p-6"
              >
                <span className="text-2xl font-extrabold text-slate-200 transition-colors group-hover:text-red-400">
                  {String(i + 1).padStart(2, "0")}
                </span>

                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-red-500">
                    {post.tag}
                  </span>
                  <h3 className="mt-2 text-base font-bold leading-snug text-slate-900">
                    {post.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-500">
                    {post.excerpt}
                  </p>
                  {post.date && (
                    <span className="mt-3 block text-[11px] text-slate-400">
                      {post.date}
                    </span>
                  )}
                </div>

                {post.img ? (
                  <div className="relative hidden h-20 w-24 shrink-0 overflow-hidden rounded-xl sm:block">
                    <Image
                      src={post.img}
                      alt={post.title}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <FiArrowUpRight
                    size={20}
                    className="mt-1 shrink-0 text-slate-400 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-slate-800"
                  />
                )}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);

export default Blog;
