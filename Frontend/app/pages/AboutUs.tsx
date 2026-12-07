import Image from "next/image";
import Link from "next/link";
import { BsArrowUpRight } from "react-icons/bs";

const chips = [
  "Verified staff",
  "Trained teams",
  "24/7 support",
  "Free site survey",
];

const btnBase =
  "group inline-flex h-12 items-center gap-3 rounded-full pl-7 pr-2 text-sm font-semibold outline-none transition focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2";

const btnPrimary = `${btnBase} bg-[#0a1f5c] text-white hover:bg-[#0d2a7a]`;

const btnIcon =
  "flex h-8 w-8 items-center justify-center rounded-full bg-red-400 text-[#0a1f5c] transition-transform group-hover:rotate-45 motion-reduce:transition-none";

const AboutUs = () => (
  <section className="w-full overflow-hidden py-8 sm:py-12 lg:py-16">
    <div className="mx-auto grid max-w-screen-3xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:px-10 2xl:px-25">
      {/* Image side: two staggered arch images + circle badge */}
      <div className="relative w-full pb-10 sm:pb-14">
        {/* decorative circle */}
        <span
          aria-hidden="true"
          className="absolute -left-4 top-1/2 h-44 w-44 -translate-y-1/2 rounded-full bg-red-400/80 blur-sm sm:h-64 sm:w-64"
        />
        {/* decorative dots */}
        <span
          aria-hidden="true"
          className="absolute -right-1 -top-3 h-24 w-24 bg-[radial-gradient(#0b3fc7_1.5px,transparent_1.5px)] bg-size-[12px_12px] opacity-40"
        />

        <div className="relative grid grid-cols-2 gap-3 sm:gap-5 lg:gap-6">
          {/* image 1: higher */}
          <div className="relative aspect-3/4 overflow-hidden rounded-t-full rounded-b-3xl shadow-xl shadow-slate-900/10">
            <Image
              src="/img/about/1.webp"
              alt="Our team at work"
              fill
              sizes="(min-width: 1024px) 28vw, 48vw"
              className="object-cover"
            />
          </div>

          {/* image 2: pushed down for the staggered look */}
          <div className="relative mt-10 aspect-3/4 overflow-hidden rounded-t-3xl rounded-b-full shadow-xl shadow-slate-900/10 sm:mt-14 lg:mt-20">
            <Image
              src="/img/about/1.webp"
              alt="Operable wall installation"
              fill
              sizes="(min-width: 1024px) 28vw, 48vw"
              className="object-cover"
            />
          </div>
        </div>

        {/* circle badge: centred between the two images */}
        <div className="absolute left-1/2 top-[46%] flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-4 border-white bg-[#0a1f5c] text-center text-white shadow-xl sm:h-32 sm:w-32 sm:border-8 lg:h-36 lg:w-36">
          <span className="text-2xl font-extrabold leading-none text-red-400 sm:text-4xl">
            31+
          </span>
          <span className="mt-1 text-[10px] font-medium leading-tight sm:text-xs">
            Years of
            <br />
            experience
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-col justify-between rounded-3xl bg-linear-to-br from-blue-50 via-white to-white p-6 ring-1 ring-slate-900/5 sm:p-8 lg:p-10">
        <div>
          <p className="flex items-center gap-3 text-xs font-semibold text-slate-800 sm:text-sm">
            <span className="h-0.5 w-8 rounded-full bg-red-400" />
            About Us
          </p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
            We offer you professional Interior design
          </h2>

          <p className="mt-4  leading-relaxed text-slate-600">
            Our solutions serve a wide range of sectors including hotels,
            conference centers, banquet halls, wedding halls, educational
            institutions, corporate offices, restaurants, exhibition centers,
            auditoriums, multi-purpose halls, and commercial facilities
            requiring flexible and adaptable space management solutions.
          </p>
          <p className="mt-4  leading-relaxed text-slate-600">
            Our product range focuses exclusively on Type 100 and Type 110
            Operable Wall Systems, engineered to deliver exceptional performance
            with acoustic ratings up to STC 55dB, superior durability, smooth
            operation, and customizable finishes. These systems are ideal for
            projects requiring privacy, sound control, and flexible room
            configurations.
          </p>
          <p className="mt-4  leading-relaxed text-slate-600">
            Whether creating multi-functional conference spaces, dividing
            banquet halls, or optimizing office environments, our advanced
            systems help clients achieve seamless space transformation without
            permanent construction.
          </p>
        </div>

        <div className="mt-8">
          <ul className="flex flex-wrap gap-2">
            {chips.map((c) => (
              <li
                key={c}
                className="rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-blue-700 ring-1 ring-blue-100"
              >
                {c}
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/about" className={btnPrimary}>
              Read More
              <span className={btnIcon}>
                <BsArrowUpRight className="h-4 w-4" />
              </span>
            </Link>
            <Link href="/contact" className={btnPrimary}>
              Talk to Us
              <span className={btnIcon}>
                <BsArrowUpRight className="h-4 w-4" />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default AboutUs;
