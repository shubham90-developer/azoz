"use client";

import { useServiceDetail } from "@/app/services/lib/useServiceDetail";

const Places = () => {
  const { service } = useServiceDetail();
  const places = service?.places;

  if (!places?.places?.length) return null;

  return (
    <section className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 sm:py-24">
      {places.label && (
        <p className="flex items-center justify-center gap-3 text-xs font-semibold text-slate-800 sm:text-sm">
          <span className="h-0.5 w-8 rounded-full bg-red-400" />
          {places.label}
          <span className="h-0.5 w-8 rounded-full bg-red-400" />
        </p>
      )}
      <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
        {places.heading}
      </h2>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {places.places.map((p, i) => (
          <span
            key={`${p}-${i}`}
            className="rounded-full border border-slate-200 bg-white px-5 py-2 text-sm font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
          >
            {p}
          </span>
        ))}
      </div>
    </section>
  );
};

export default Places;
