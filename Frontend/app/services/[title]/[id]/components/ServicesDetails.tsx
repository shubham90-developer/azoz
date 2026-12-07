import Link from "next/link";

import { BsArrowUpRight } from "react-icons/bs";
import { LuPhone } from "react-icons/lu";

const ServicesDetails = () => (
  <section className="relative overflow-hidden bg-white">
    {/* dotted grid + glows */}
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage: "radial-gradient(#cbd5e1 1px, transparent 1px)",
          backgroundSize: "26px 26px",
          maskImage:
            "radial-gradient(ellipse at 70% 30%, black 0%, transparent 65%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at 70% 30%, black 0%, transparent 65%)",
        }}
      />
      <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-200/50 blur-3xl" />
      <div className="absolute -right-24 top-1/4 h-96 w-96 rounded-full bg-indigo-200/50 blur-3xl" />
    </div>

    <div className="relative mx-auto max-w-screen-3xl  py-16 sm:py-24  px-4 sm:px-6 lg:px-10 2xl:px-25">
      <div className="grid items-center gap-16 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
        {/* ───── content ───── */}
        <div>
          <div>
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-slate-800 sm:text-sm">
              <span className="h-0.5 w-8 rounded-full bg-red-400" />
              ALTHARWANEYA INTERIOR SOLUTIONS
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-4xl">
              Operable Wall Abu Dhabi | Movable Wall Systems & Acoustic
              Partitions UAE
            </h2>
          </div>

          <p className="mt-6  text-lg leading-relaxed text-slate-600">
            Looking for Operable Wall Ajman solutions? ALTHARWANEYA INTERIOR
            SOLUTIONS – AZOZ OPERABLE WALL UAE provides Type 100 and Type 110
            operable wall systems with up to 55dB acoustic performance for
            hotels, conference rooms, banquet halls, offices, and commercial
            spaces across Ajman.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              href="/contact"
              className="group inline-flex h-12 items-center gap-3 rounded-full bg-[#0a1f5c] pl-7 pr-2 text-sm font-semibold text-white shadow-lg shadow-blue-900/25 outline-none transition hover:bg-[#0d2a7a] focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              Contact Us
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-red-400 text-[#0a1f5c] transition-transform group-hover:rotate-45 motion-reduce:transition-none">
                <BsArrowUpRight className="h-4 w-4" />
              </span>
            </Link>

            <Link
              href="tel:+971 2 517 5127"
              className="inline-flex h-12 items-center gap-2 rounded-full border border-slate-300 bg-white px-7 text-sm font-semibold text-slate-700 outline-none transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              <LuPhone className="h-4 w-4" />
              +971 2 517 5127
            </Link>
          </div>
        </div>

        {/* ───── image (smaller) ───── */}
        <div className="relative mx-auto w-full max-w-xs sm:max-w-sm lg:max-w-md">
          {/* spinning dashed ring */}
          <div
            aria-hidden
            className="absolute -right-8 -top-8 h-44 w-44 animate-spin rounded-full border-2 border-dashed border-red-400/70 motion-reduce:animate-none"
            style={{ animationDuration: "30s" }}
          />
          {/* offset frame */}
          <div
            aria-hidden
            className="absolute -bottom-4 -left-4 h-full w-full rounded-t-[14rem] rounded-b-4xl border-2 border-blue-200"
          />

          {/* arch-shaped image */}
          <div className="relative aspect-4/5 overflow-hidden   bg-linear-to-br from-sky-600 to-blue-800 shadow-2xl shadow-blue-900/25">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: "url(/img/services/s1.webp)" }}
            />
            <div className="absolute inset-0 bg-linear-to-t from-slate-950/60 via-transparent to-transparent" />
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default ServicesDetails;
