"use client";

import { useGetCareersQuery } from "@/store/careersApi";
import type { Localized } from "@/store/bannerApi";
import { useLang } from "@/store/useLang";

import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { BsArrowUpRight } from "react-icons/bs";

/* ---------- Posted date (safe for prerendering) ---------- */

const formatDate = (iso: string, lang: "en" | "ar") =>
  new Date(iso).toLocaleDateString(lang === "ar" ? "ar-AE" : "en-IN", {
    day: "numeric",
    month: "short",
    timeZone: "UTC", // same output on server and browser
  });

const relative = (iso: string, lang: "en" | "ar") => {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  const posted = lang === "ar" ? "نُشر" : "Posted";
  if (days < 0 || days >= 30) return `${posted} ${formatDate(iso, lang)}`;
  return `${posted} ${new Intl.RelativeTimeFormat(lang, { numeric: "auto" }).format(-days, "day")}`;
};

const PostedAgo = ({ date, lang }: { date: string; lang: "en" | "ar" }) => {
  const [text, setText] = useState(
    () => `${lang === "ar" ? "نُشر" : "Posted"} ${formatDate(date, lang)}`,
  );
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setText(relative(date, lang));
  }, [date, lang]);
  return <>{text}</>;
};

/* ---------- Component ---------- */

const Career = () => {
  const lang = useLang();
  const { data, isLoading, isError } = useGetCareersQuery();
  const tr = (value?: Localized) =>
    value?.[lang] || value?.en || value?.ar || "";
  const jobs = (data ?? []).map((job) => ({
    id: job._id,
    title: tr(job.title),
    slug: job.slug,
    type: tr(job.employmentType),
    location: tr(job.location),
    summary: tr(job.summary),
    posted: job.postedAt,
    image: job.image?.url || "",
  }));
  return (
    <section className="relative isolate overflow-hidden bg-slate-50 px-4 py-20 sm:px-8">
      {/* Background texture: soft color glows */}
      <div
        aria-hidden
        className="absolute -left-24 -top-24 -z-10 h-80 w-80 rounded-full bg-red-200/50 blur-3xl"
      />
      <div
        aria-hidden
        className="absolute -bottom-24 -right-24 -z-10 h-96 w-96 rounded-full bg-indigo-200/50 blur-3xl"
      />

      {/* Heading */}
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-10 2xl:px-25">
        <p className="inline-flex items-center gap-3 text-xs font-semibold text-slate-800 sm:text-sm">
          <span className="h-0.5 w-8 rounded-full bg-red-500" />
          Open positions
          <span className="h-0.5 w-8 rounded-full bg-red-500" />
        </p>
        <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
          Build Your Career With Us
        </h2>
      </div>

      {!jobs.length && (
        <p
          role={isError ? "alert" : "status"}
          className="py-6 text-center text-sm text-slate-500"
        >
          {isLoading
            ? lang === "ar"
              ? "جارٍ التحميل…"
              : "Loading jobs…"
            : isError
              ? lang === "ar"
                ? "تعذر تحميل المحتوى."
                : "Unable to load job openings."
              : lang === "ar"
                ? "لا توجد بيانات متاحة."
                : "No open positions at the moment."}
        </p>
      )}
      {/* Job cards */}
      <div className="mx-auto mt-9 flex max-w-screen-3xl snap-x snap-mandatory gap-4 overflow-x-auto  py-3 lg:grid lg:grid-cols-5 lg:gap-3 lg:overflow-visible xl:gap-5  px-4 sm:px-6 lg:px-10 2xl:px-25">
        {jobs.map((job) => (
          <article
            key={job.id}
            className="group/card flex w-64 min-w-0 shrink-0 snap-start flex-col lg:w-auto overflow-hidden rounded-3xl bg-white/90 p-2 shadow-sm ring-1 ring-slate-200 backdrop-blur transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:ring-[#0a1f5c]/20"
          >
            {/* Post image */}
            <div className="relative aspect-16/10 overflow-hidden rounded-2xl bg-linear-to-br from-sky-600 to-blue-800">
              {job.image && (
                <Image
                  src={job.image}
                  unoptimized
                  alt={`${job.title} job post`}
                  fill
                  sizes="(min-width: 1024px) 20vw, 256px"
                  className="object-cover transition duration-500 group-hover/card:scale-105"
                />
              )}
              <div className="absolute inset-0 bg-linear-to-t from-black/40 to-transparent" />
              <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-800 backdrop-blur">
                {job.type}
              </span>
              <span className="absolute bottom-3 left-3 text-xs font-medium text-white">
                {job.posted && Number.isFinite(Date.parse(job.posted)) && (
                  <PostedAgo date={job.posted} lang={lang} />
                )}
              </span>
            </div>

            {/* Content */}
            <div className="flex flex-1 flex-col gap-2 p-2 xl:p-4">
              <h3 className="text-lg font-semibold text-slate-900">
                {job.title}
              </h3>
              <p className="text-sm font-medium text-indigo-600">
                {job.location}
              </p>
              <p className="text-sm leading-relaxed text-slate-600">
                {job.summary}
              </p>

              {/* Button (mt-auto keeps it aligned at the bottom) */}
              <div className="mt-auto flex items-center justify-center pt-5">
                <Link
                  href={`/careers/${encodeURIComponent(job.slug)}`}
                  className="group/btn inline-flex h-11 flex-1 items-center justify-between gap-2 whitespace-nowrap rounded-full bg-[#0a1f5c] pl-3 xl:pl-5 pr-1.5 text-sm font-semibold text-white outline-none transition hover:bg-[#0d2a7a] focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                >
                  Apply Now
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-500 text-[#0a1f5c] transition-transform group-hover/btn:rotate-45 motion-reduce:transition-none">
                    <BsArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default Career;
