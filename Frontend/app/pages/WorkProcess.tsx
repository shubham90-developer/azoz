import React from "react";
import { BsCompass, BsLightbulb, BsRulers } from "react-icons/bs";

/* ---------- Data ---------- */
const steps = [
  {
    no: "01",
    icon: <BsCompass className="h-6 w-6" />,
    title: "Strategy And Planning",
    text: "Comprehensive strategy and planning services for efficient project execution and success.",
  },
  {
    no: "02",
    icon: <BsLightbulb className="h-6 w-6" />,
    title: "Concept Design",
    text: "Turning visions into reality through innovative and thoughtful concept design.",
  },
  {
    no: "03",
    icon: <BsRulers className="h-6 w-6" />,
    title: "Design Development",
    text: "Transforming design concepts into detailed solutions ready for execution and delivery.",
  },
];

const outline = "text-transparent [-webkit-text-stroke:1.5px_#fbbf24]";

/* ---------- Component ---------- */
const WorkProcess = () => {
  return (
    <section className="relative w-full overflow-hidden bg-slate-800 py-16 sm:py-20 lg:py-24">
      {/* soft glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-0 h-80 w-80 rounded-full bg-red-400/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-red-400/10 blur-3xl"
      />

      {/* watermark */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-6 hidden -translate-x-1/2 select-none whitespace-nowrap text-[8rem] font-extrabold uppercase leading-none tracking-tight text-transparent opacity-[0.07] [-webkit-text-stroke:1.5px_#ffffff] lg:block xl:text-[10rem]"
      >
        Work Process
      </span>

      <div className="relative mx-auto max-w-screen-3xl px-4 sm:px-6 lg:px-10 2xl:px-25">
        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-red-400 sm:text-sm">
            <span className="h-0.5 w-8 rounded-full bg-red-400" />
            Work Process
            <span className="h-0.5 w-8 rounded-full bg-red-400" />
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl xl:text-5xl">
            How We Bring Your Ideas to Life
          </h2>
          <p className="mt-4 leading-relaxed text-white/60">
            A clear, three-step approach that keeps every project on track from
            the first plan to the final delivery.
          </p>
        </div>

        {/* Steps */}
        <ol className="relative mt-12 grid gap-6 sm:mt-16 md:grid-cols-3 lg:gap-8">
          {/* connector line (desktop) */}
          <div
            aria-hidden="true"
            className="absolute left-[16%] right-[16%] top-13 hidden border-t border-dashed border-red-400/30 md:block"
          />

          {steps.map((s) => (
            <li
              key={s.no}
              className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/3 p-6 backdrop-blur-sm transition duration-300 hover:-translate-y-2 hover:border-red-400/40 hover:bg-white/6 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-8"
            >
              {/* icon + number */}
              <div className="flex items-start justify-between">
                <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-400 text-[#1f1f1f] shadow-lg shadow-red-400/20 transition-transform duration-300 group-hover:rotate-6 motion-reduce:transition-none">
                  {s.icon}
                </span>
                <span
                  aria-hidden="true"
                  className={`${outline} text-6xl font-extrabold leading-none transition-all duration-300 group-hover:text-red-400/20 sm:text-7xl`}
                >
                  {s.no}
                </span>
              </div>

              <p className="mt-8 text-xs font-semibold uppercase tracking-widest text-red-400">
                Step {s.no}
              </p>
              <h3 className="mt-2 text-2xl font-bold tracking-tight text-white">
                {s.title}
              </h3>
              <p className="mt-3 leading-relaxed text-white/60">{s.text}</p>

              {/* animated bottom accent */}
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 h-1 w-0 bg-red-400 transition-all duration-500 group-hover:w-full motion-reduce:transition-none"
              />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default WorkProcess;
