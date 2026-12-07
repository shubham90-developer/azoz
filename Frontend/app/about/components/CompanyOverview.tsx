import React from "react";

const cards = [
  {
    no: "01",
    title: "What We Do",
    text: "We provide advanced operable wall systems and movable partition solutions designed to create flexible, functional, and modern interior spaces.",
  },
  {
    no: "02",
    title: "Operable Wall Systems",
    text: "Our high-quality operable wall systems offer smooth operation, flexible space division, and excellent acoustic performance for different environments.",
  },
  {
    no: "03",
    title: "Acoustic Sliding Partitions",
    text: "Our acoustic sliding and folding partitions help reduce noise, improve privacy, and provide efficient space management for commercial interiors.",
  },
  {
    no: "04",
    title: "Where We Serve",
    text: "We serve offices, hotels, conference rooms, educational institutions, commercial buildings, and hospitality spaces across the UAE and GCC region.",
  },
];

const CompanyOverview = () => {
  return (
    <section className="w-full bg-slate-50 py-16 text-slate-800 sm:py-20">
      <div className="mx-auto max-w-screen-3xl px-4 sm:px-6 lg:px-10 2xl:px-25">
        {/* Header */}
        <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
          <div className="max-w-xl">
            <p className="flex items-center gap-3 text-xs font-semibold text-slate-800 sm:text-sm">
              <span className="h-0.5 w-8 rounded-full bg-red-400" />
              Company Overview
            </p>

            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
              Transforming Spaces With Innovative Partition Solutions
            </h2>
          </div>

          <div className="lg:w-[28%] lg:border-l lg:border-slate-300 lg:pl-10">
            <p className="text-xs leading-relaxed text-slate-500">
              ALTHARWANEYA INTERIOR SOLUTIONS – AZOZ OPERABLE WALL UAE delivers
              advanced operable wall systems, movable partitions, and acoustic
              sliding folding wall solutions.
            </p>
          </div>
        </div>

        {/* Cards */}
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card, i) => (
            <article
              key={card.no}
              className={`group rounded-xl border border-slate-200 p-8 transition-colors duration-300 hover:bg-slate-100 ${
                i === 0 ? "bg-slate-100" : "bg-white"
              }`}
            >
              <span className="block text-5xl font-light text-slate-300 transition-colors group-hover:text-slate-400">
                {card.no}
              </span>

              <span className="mt-6 block h-px w-8 bg-slate-300 transition-all duration-300 group-hover:w-12 group-hover:bg-slate-800" />

              <h3 className="mt-6 text-xl font-medium text-slate-900">
                {card.title}
              </h3>

              <p className="mt-5 text-xs leading-relaxed text-slate-500">
                {card.text}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CompanyOverview;
