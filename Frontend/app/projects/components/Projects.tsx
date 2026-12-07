import Image from "next/image";
import Link from "next/link";
import { FiArrowRight, FiArrowUpRight } from "react-icons/fi";

type Project = { id: string; title: string; img: string; className: string };

const projects: Project[] = [
  {
    id: "01",
    title: "Solid Operable Partitions",
    img: "/img/projects/1.webp",
    className: "sm:col-span-2 lg:col-span-2 lg:row-span-2",
  },
  {
    id: "02",
    title: "Acoustic Sliding Partition",
    img: "/img/projects/2.webp",
    className: "",
  },
  {
    id: "03",
    title: "Countries We Export",
    img: "/img/projects/3.webp",
    className: "",
  },
  {
    id: "04",
    title: "Sanitary & Flooring Work",
    img: "/img/projects/4.webp",
    className: "",
  },
  {
    id: "05",
    title: "Architecture- Urban Living",
    img: "/img/projects/5.webp",
    className: "",
  },
  {
    id: "06",
    title: "Exterior Home Design",
    img: "/img/projects/6.webp",
    className: "",
  },
  // PLACEHOLDERS – replace titles and images for 07, 08 and 09 with your real projects
  {
    id: "07",
    title: "Office Glass Partitions",
    img: "/img/projects/7.webp",
    className: "",
  },
  {
    id: "08",
    title: "Banquet Hall Dividers",
    img: "/img/projects/8.webp",
    className: "",
  },
  {
    id: "09",
    title: "Hotel Ballroom Walls",
    img: "/img/projects/9.webp",
    className: "",
  },
];

const Projects = () => (
  <section className="relative w-full overflow-hidden bg-slate-50 py-16 text-slate-800 sm:py-24">
    {/* soft background glow */}
    <div
      aria-hidden
      className="pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full bg-blue-200/40 blur-3xl"
    />
    <div
      aria-hidden
      className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-red-200/30 blur-3xl"
    />

    <div className="relative mx-auto max-w-screen-3xl px-5 lg:px-10 2xl:px-25">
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
        </div>
      </div>

      {/* Bento grid: 9 projects */}
      <div className="mt-12 grid auto-rows-70 grid-cols-1 gap-4 sm:mt-16 sm:grid-cols-2 sm:gap-5 lg:auto-rows-62.5 lg:grid-cols-4 xl:auto-rows-72.5">
        {projects.map(({ id, title, img, className }) => (
          <Link
            key={id}
            href={`/projects/${title}/${id}`}
            className={`group relative isolate block overflow-hidden rounded-3xl bg-slate-800 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-900/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0b3fc7] focus-visible:ring-offset-2 ${className}`}
          >
            <Image
              src={img}
              alt={title}
              fill
              sizes={
                id === "01"
                  ? "(min-width: 1024px) 50vw, 100vw"
                  : "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
              }
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            />

            {/* overlays */}
            <div className="absolute inset-0 bg-linear-to-t from-slate-950/85 via-slate-900/20 to-transparent" />
            <div className="absolute inset-0 bg-[#0a1f5c]/0 transition-colors duration-500 group-hover:bg-[#0a1f5c]/30" />

            {/* number badge */}
            <span className="absolute left-4 top-4 flex h-10 items-center rounded-full border border-white/30 bg-white/15 px-4 text-xs font-semibold tracking-widest text-white backdrop-blur-md">
              {id}
            </span>

            {/* arrow button (top right, shows on hover) */}
            <span className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-800 opacity-0 shadow-lg transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 sm:-translate-y-2">
              <FiArrowUpRight size={18} />
            </span>

            {/* glass caption */}
            <div className="absolute inset-x-3 bottom-3 sm:inset-x-4 sm:bottom-4">
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/20 bg-white/10 p-3 backdrop-blur-md transition-colors duration-300 group-hover:bg-white/20 sm:p-4">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-red-300">
                    Project
                  </p>
                  <h3
                    className={`mt-1 font-semibold leading-snug text-white ${
                      id === "01"
                        ? "text-base sm:text-lg"
                        : "line-clamp-2 text-sm"
                    }`}
                  >
                    {title}
                  </h3>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-black transition-transform duration-300 group-hover:translate-x-1">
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

export default Projects;
