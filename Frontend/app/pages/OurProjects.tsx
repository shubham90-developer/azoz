import Image from "next/image";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import { BsArrowUpRight } from "react-icons/bs";

const projects = [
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
];

const btnBase =
  "group inline-flex h-12 items-center gap-3 rounded-full pl-7 pr-2 text-sm font-semibold outline-none transition focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2";

const btnPrimary = `${btnBase} bg-[#0a1f5c] text-white hover:bg-[#0d2a7a] mt-3`;

const btnIcon =
  "flex h-8 w-8 items-center justify-center rounded-full bg-red-400 text-[#0a1f5c] transition-transform group-hover:rotate-45 motion-reduce:transition-none";

const OurProjects = () => (
  <section className="w-full bg-slate-50 py-16 text-slate-800 sm:py-20">
    <div className="mx-auto max-w-screen-3xl px-5 lg:gap-12 lg:px-10 2xl:px-25">
      {/* Header */}
      <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
        <div className="max-w-xl">
          <p className="flex items-center gap-3 text-xs font-semibold text-slate-800 sm:text-sm">
            <span className="h-0.5 w-8 rounded-full bg-red-500" />
            Our Projects
          </p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
            Design Made Real Showcasing Latest Projects
          </h2>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-slate-600">
            Discover recent projects that showcase creativity, craftsmanship,
            and exceptional execution.
          </p>
        </div>

        <div className="lg:w-[34%] lg:border-l lg:border-slate-300 lg:pl-10">
          <p className="text-sm leading-relaxed text-slate-600">
            Explore our latest interior design projects, where creativity meets
            functionality to transform ideas into beautiful, inspiring spaces.
          </p>
          <Link href="/projects" className={btnPrimary}>
            View More
            <span className={btnIcon}>
              <BsArrowUpRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </div>

      {/* Grid */}
      <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
        {projects.map(({ id, title, img }) => (
          <Link
            key={id}
            href={`/projects/${title}/${id}`}
            className="group relative block aspect-7/8 overflow-hidden rounded-2xl bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-800 focus-visible:ring-offset-2"
          >
            <Image
              src={img}
              alt={title}
              fill
              sizes="(min-width: 1280px) 16vw, (min-width: 768px) 32vw, (min-width: 640px) 48vw, 100vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-linear-to-t from-slate-900/90 via-slate-900/20 to-transparent" />

            <div className="absolute inset-x-0 bottom-0 p-4">
              <div className="flex items-center gap-2 text-[10px] font-semibold text-white">
                <span>{id}</span>
                <span className="h-px w-6 bg-white/70" />
              </div>
              <div className="mt-2 flex items-end justify-between gap-3">
                <h3 className="text-sm font-semibold leading-snug text-white">
                  {title}
                </h3>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/80 text-white transition-colors group-hover:bg-white group-hover:text-slate-800">
                  <FiArrowRight size={16} />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  </section>
);

export default OurProjects;
