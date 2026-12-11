"use client";

import Image from "next/image";
import { LuCircleCheck, LuSparkles } from "react-icons/lu";
import { useServiceDetail } from "@/app/services/lib/useServiceDetail";

const Heading = ({ children }: { children: React.ReactNode }) => (
  <h2 className="flex items-center gap-3 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
    {children}
  </h2>
);

const Overview = () => {
  const { service } = useServiceDetail();
  if (!service) return null;

  const { overview, whatIs, systemTypes } = service;
  const photos = (service.overviewPhotos ?? []).filter(
    (p) => p.image?.[0]?.url,
  );
  const paragraphs = overview?.paragraphs ?? [];
  const applications = whatIs?.applications ?? [];
  const types = systemTypes ?? [];

  const hasOverview = Boolean(
    overview?.heading || paragraphs.length || photos.length,
  );
  const hasWhatIs = Boolean(
    whatIs?.heading || whatIs?.text || applications.length,
  );

  if (!hasOverview && !hasWhatIs && !types.length) return null;

  return (
    <section className="relative overflow-hidden bg-slate-50 py-12 sm:py-16">
      <div
        aria-hidden
        className="pointer-events-none absolute -end-24 -top-24 h-80 w-80 rounded-full bg-sky-400/25 blur-3xl"
      />

      <div className="relative mx-auto max-w-screen-3xl space-y-14 px-5 sm:px-6 lg:px-10 2xl:px-25">
        {/* ───────── Overview ───────── */}
        {hasOverview && (
          <div>
            {overview.heading && <Heading>{overview.heading}</Heading>}
            {paragraphs.length > 0 && (
              <div className="mt-5 space-y-3 text-sm leading-7 text-slate-600 sm:text-base">
                {paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            )}

            {photos.length > 0 && (
              <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-6">
                {photos.map((p, i) => (
                  <div
                    key={p._id ?? i}
                    className="group relative aspect-4/5 overflow-hidden rounded-2xl bg-linear-to-br from-sky-600 to-blue-900 shadow-xl shadow-slate-900/10 sm:aspect-4/3 sm:rounded-3xl"
                  >
                    <Image
                      src={p.image[0].url}
                      alt={p.alt || overview.heading}
                      fill
                      sizes="50vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-slate-950/30 to-transparent" />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ───────── What is ... ───────── */}
        {hasWhatIs && (
          <div>
            {whatIs.heading && <Heading>{whatIs.heading}</Heading>}
            {whatIs.text && (
              <p className="mt-5 text-sm leading-7 text-slate-600 sm:text-base">
                {whatIs.text}
              </p>
            )}

            {applications.length > 0 && (
              <ul className="mt-6 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 lg:grid-cols-3">
                {applications.map((a, i) => (
                  <li
                    key={`${a}-${i}`}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                      <LuSparkles className="h-4 w-4" aria-hidden="true" />
                    </span>
                    {a}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* ───────── System types ───────── */}
        {types.length > 0 && (
          <div className="grid gap-6 lg:grid-cols-2">
            {types.map((type, i) => (
              <div
                key={type._id ?? i}
                className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-900/10 sm:p-8"
              >
                {type.heading && <Heading>{type.heading}</Heading>}
                <p className="mt-5 text-sm leading-7 text-slate-600">
                  <span className="font-bold text-[#0a1f5c]">{type.name}</span>{" "}
                  {type.text}
                </p>

                {type.features?.length > 0 && (
                  <>
                    <p className="mt-6 text-sm font-bold uppercase tracking-wider text-slate-900">
                      {type.featuresLabel}
                    </p>
                    <ul className="mt-3 divide-y divide-dashed divide-slate-200">
                      {type.features.map((f, j) => (
                        <li
                          key={`${f}-${j}`}
                          className="flex items-center gap-3 py-2.5 text-sm text-slate-700"
                        >
                          <LuCircleCheck
                            className="h-4 w-4 shrink-0 text-blue-600"
                            aria-hidden="true"
                          />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default Overview;
