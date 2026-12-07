import React from "react";
import type { IconType } from "react-icons";
import {
  LuLayoutGrid,
  LuPaintbrush,
  LuPiggyBank,
  LuRepeat,
  LuVolume2,
} from "react-icons/lu";

const benefits: { title: string; text: string; icon: IconType }[] = [
  {
    title: "Flexible Space Utilization",
    text: "Quickly transform a large room into multiple functional areas.",
    icon: LuLayoutGrid,
  },
  {
    title: "Improved Acoustic Control",
    text: "Reduce sound transfer between adjacent spaces with acoustic ratings up to 55dB.",
    icon: LuVolume2,
  },
  {
    title: "Cost-Effective Space Management",
    text: "Maximize existing floor space without expensive structural modifications.",
    icon: LuPiggyBank,
  },
  {
    title: "Modern Aesthetics",
    text: "Available in various finishes to complement interior designs.",
    icon: LuPaintbrush,
  },
  {
    title: "Efficient Room Conversion",
    text: "Convert conference halls, meeting rooms, banquet spaces, and educational facilities in minutes.",
    icon: LuRepeat,
  },
];

const Benefits = () => {
  return (
    <section className="relative overflow-hidden bg-white py-12 sm:py-16">
      {/* soft glow, top right */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-sky-400/25 blur-3xl"
      />

      <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <h2 className="flex items-center gap-3 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
          <span className="h-7 w-1.5 rounded-full bg-red-400" />
          Benefits Of Operable Wall Systems
        </h2>

        <ul className="mt-8 grid gap-5 sm:grid-cols-2">
          {benefits.map(({ title, text, icon: Icon }, i) => (
            <li
              key={title}
              className="group relative flex gap-4 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-900/10 sm:p-6"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 transition-colors duration-300 group-hover:bg-linear-to-br group-hover:from-sky-500 group-hover:to-blue-800 group-hover:text-white">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>

              <div className="min-w-0">
                <h3 className="font-semibold text-slate-900">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                  {text}
                </p>
              </div>

              {/* big faded number */}
              <span
                aria-hidden
                className="pointer-events-none absolute -right-1 -top-3 text-6xl font-black tabular-nums text-slate-100 transition-colors duration-300 group-hover:text-blue-100"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Benefits;
