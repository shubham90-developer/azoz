"use client";

import React, { useState } from "react";
import {
  BsArrowUpRight,
  BsBriefcase,
  BsCashStack,
  BsCheck2,
  BsClock,
  BsPeople,
} from "react-icons/bs";

const INFO = [
  { icon: BsBriefcase, value: "Senior Architect", label: "Post" },
  { icon: BsClock, value: "Full Time", label: "Status" },
  { icon: BsCashStack, value: "Negotiable", label: "Salary" },
  { icon: BsPeople, value: "05", label: "No. of Vacancies" },
];

const OVERVIEW = [
  "Add a short description of the role here: what the person will work on, which team they will join and what a typical week looks like.",
  "Add more detail here about your company, the kind of projects you handle and how this role contributes to them.",
];

const LISTS = [
  {
    title: "Experience",
    items: [
      "Professional and certified designers",
      "Knowledge of quality materials and finishes",
      "Digital project planning and material selection",
      "Good computer skills, including Microsoft Office",
    ],
  },
  {
    title: "Requirements",
    items: [
      "A degree in architecture or a related field",
      "A strong design portfolio",
      "Clear communication with clients and site teams",
      "Ability to manage deadlines across projects",
    ],
  },
];

const MAX_FILE_MB = 5;

const inputClass =
  "w-full rounded-lg border border-blue-100 bg-blue-50/50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#1d3fbb] focus:bg-white focus:ring-2 focus:ring-[#1d3fbb]/20";

const Heading = ({ children }: { children: React.ReactNode }) => (
  <h2 className="flex items-center gap-3 text-xl font-extrabold text-[#1d3fbb]">
    {children}
  </h2>
);

type Status = "idle" | "sending" | "success" | "error";

const ApplyForm = () => {
  const [status, setStatus] = useState<Status>("idle");
  const [fileError, setFileError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const resume = data.get("resume") as File;

    if (!/\.(pdf|docx?)$/i.test(resume.name)) {
      setFileError("Please upload a PDF or Word file.");
      return;
    }
    if (resume.size > MAX_FILE_MB * 1024 * 1024) {
      setFileError(`File must be ${MAX_FILE_MB} MB or smaller.`);
      return;
    }

    setFileError("");
    setStatus("sending");

    try {
      const res = await fetch("/api/apply", { method: "POST", body: data });
      if (!res.ok) throw new Error("Request failed");
      form.reset();
      setStatus("success");
    } catch {
      setStatus("error");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="overflow-hidden rounded-2xl border-t-4 border-red-600 bg-white shadow-xl shadow-blue-900/10"
    >
      <div className="bg-[#1d3fbb] px-6 py-5 text-white">
        <h2 className="text-xl font-extrabold">Apply Now</h2>
        <p className="mt-1 text-sm text-blue-100">
          Fields marked * are required.
        </p>
      </div>
      <div className="space-y-4 p-6">
        <input type="hidden" name="position" value="Senior Architect" />

        <label className="block space-y-1.5 text-sm font-medium text-slate-700">
          <span>Full name *</span>
          <input
            name="name"
            required
            autoComplete="name"
            className={inputClass}
          />
        </label>

        <label className="block space-y-1.5 text-sm font-medium text-slate-700">
          <span>Email *</span>
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            className={inputClass}
          />
        </label>

        <label className="block space-y-1.5 text-sm font-medium text-slate-700">
          <span>Phone *</span>
          <input
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            className={inputClass}
          />
        </label>

        <label className="block space-y-1.5 text-sm font-medium text-slate-700">
          <span>Resume * (PDF or Word, max {MAX_FILE_MB} MB)</span>
          <input
            name="resume"
            type="file"
            required
            accept=".pdf,.doc,.docx"
            onChange={() => setFileError("")}
            className={`${inputClass} file:mr-3 file:rounded-full file:border-0 file:bg-[#1d3fbb] file:px-3 file:py-1 file:text-xs file:font-semibold file:text-white`}
          />
        </label>
        {fileError && (
          <p role="alert" className="text-sm text-red-600">
            {fileError}
          </p>
        )}

        <label className="block space-y-1.5 text-sm font-medium text-slate-700">
          <span>Cover letter</span>
          <textarea
            name="message"
            rows={4}
            className={`${inputClass} resize-y`}
          />
        </label>

        <button
          type="submit"
          disabled={status === "sending"}
          className="group inline-flex h-12 w-full items-center justify-between rounded-lg bg-slate-900 cursor-pointer pl-5 pr-2 text-sm font-semibold text-white transition hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-[#1d3fbb] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === "sending" ? "Sending..." : "Submit Application"}
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-white text-red-600 transition-transform group-hover:rotate-45">
            <BsArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </button>

        <p aria-live="polite" className="text-sm">
          {status === "success" && (
            <span className="text-green-700">
              Your application has been sent.
            </span>
          )}
          {status === "error" && (
            <span className="text-red-600">
              Your application could not be sent. Please try again.
            </span>
          )}
        </p>
      </div>
    </form>
  );
};

const CareerDetails = () => (
  <section className="bg-slate-50 pb-16">
    {/* Info strip, overlapping the banner */}
    <div className="relative mx-auto -mt-14 max-w-6xl px-4 sm:px-8 xl:px-0">
      <dl className="grid gap-px overflow-hidden rounded-2xl border-b-4 border-red-600 bg-blue-100 shadow-xl shadow-blue-900/10 sm:grid-cols-2 lg:grid-cols-4">
        {INFO.map(({ icon: Icon, value, label }) => (
          <div key={label} className="flex items-center gap-4 bg-white p-5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1d3fbb]">
              <Icon aria-hidden className="h-5 w-5" />
            </span>
            <div className="flex flex-col-reverse">
              <dt className="text-xs text-slate-500">{label}</dt>
              <dd className="font-bold text-slate-900">{value}</dd>
            </div>
          </div>
        ))}
      </dl>
    </div>

    <div className="mx-auto mt-10 grid max-w-6xl gap-8 px-4 sm:px-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] xl:px-0">
      {/* Left side */}
      <div className="space-y-6">
        <div className="space-y-4 rounded-2xl bg-white p-6 ring-1 ring-blue-100">
          <Heading>Job Overview</Heading>
          {OVERVIEW.map((text) => (
            <p key={text} className="text-sm leading-7 text-slate-600">
              {text}
            </p>
          ))}
        </div>

        {LISTS.map((list) => (
          <div
            key={list.title}
            className="space-y-5 rounded-2xl bg-white p-6 ring-1 ring-blue-100"
          >
            <Heading>{list.title}</Heading>
            <ul className="grid gap-3 sm:grid-cols-2">
              {list.items.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 rounded-xl bg-blue-50/60 p-4 text-sm text-slate-700"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-600 text-white">
                    <BsCheck2 aria-hidden className="h-4 w-4" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Right side: apply form */}
      <aside id="apply" className="scroll-mt-6 self-start">
        <ApplyForm />
      </aside>
    </div>
  </section>
);

export default CareerDetails;
