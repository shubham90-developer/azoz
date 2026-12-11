"use client";

import { ServiceIconGlyph } from "@/app/services/lib/serviceIcons";
import { useServiceDetail } from "@/app/services/lib/useServiceDetail";

const WhyChooseUs = () => {
  const { service } = useServiceDetail();
  const why = service?.whyChooseUs;

  if (!why?.items?.length) return null;

  return (
    <section className="relative overflow-hidden bg-[#0a1f5c] py-16 sm:py-24">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -start-24 top-0 h-80 w-80 rounded-full bg-blue-500/30 blur-3xl" />
        <div className="absolute -end-24 bottom-0 h-80 w-80 rounded-full bg-red-400/15 blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage:
              "radial-gradient(ellipse at center, black 0%, transparent 75%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at center, black 0%, transparent 75%)",
          }}
        />
      </div>

      <div className="relative mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-10 2xl:px-25">
        <div className="mx-auto max-w-3xl text-center">
          {why.label && (
            <p className="flex items-center justify-center gap-3 text-xs font-semibold uppercase tracking-widest text-red-400 sm:text-sm">
              <span className="h-0.5 w-8 rounded-full bg-red-400" />
              {why.label}
              <span className="h-0.5 w-8 rounded-full bg-red-400" />
            </p>
          )}
          <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
            {why.heading}
          </h2>
        </div>

        <ol className="mt-16 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {why.items.map((item, i) => {
            return (
              <li
                key={item._id ?? i}
                className="group relative overflow-visible rounded-3xl border border-white/10 bg-white/5 p-6 pt-12 backdrop-blur transition duration-300 hover:-translate-y-1.5 hover:border-red-400/40 hover:bg-white/10"
              >
                <span className="absolute -top-7 start-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-400 text-[#0a1f5c] shadow-lg shadow-red-400/30 transition-transform duration-300 group-hover:rotate-6">
                  <ServiceIconGlyph name={item.icon} className="h-6 w-6" />
                </span>

                <span
                  aria-hidden
                  className="pointer-events-none absolute bottom-2 end-5 text-6xl font-black leading-none text-white/10 transition-colors group-hover:text-red-400/25"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>

                <h3 className="text-lg font-semibold leading-snug text-white">
                  {item.title}
                </h3>
                <p className="mt-2 pb-8 text-sm leading-relaxed text-blue-100/70">
                  {item.text}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
};

export default WhyChooseUs;
