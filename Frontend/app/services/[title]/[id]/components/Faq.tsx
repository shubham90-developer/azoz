"use client";

import { useState } from "react";
import Link from "next/link";
import { LuArrowUpRight, LuChevronDown, LuPhone } from "react-icons/lu";
import { useServiceDetail } from "@/app/services/lib/useServiceDetail";
import { telHref, uiText } from "@/app/services/lib/uiText";

const Faq = () => {
  const { service, lang } = useServiceDetail();
  const [open, setOpen] = useState<number | null>(0);
  const t = uiText(lang);

  const faq = service?.faq;
  if (!service || !faq?.items?.length) return null;

  const phone = service.hero?.phone;
  const contactHref = service.hero?.contactButtonHref || "/contact";

  return (
    <section className="relative overflow-hidden bg-slate-50 py-16 sm:py-24">
      <div
        aria-hidden
        className="pointer-events-none absolute -end-24 top-0 h-80 w-80 rounded-full bg-blue-200/40 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[380px_1fr] lg:gap-16 lg:px-8">
        {/* heading + help card */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          {faq.label && (
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-slate-800 sm:text-sm">
              <span className="h-0.5 w-8 rounded-full bg-red-400" />
              {faq.label}
            </p>
          )}
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-4xl">
            {faq.heading}
          </h2>
          {faq.description && (
            <p className="mt-4 leading-relaxed text-slate-500">
              {faq.description}
            </p>
          )}

          <div className="mt-8 rounded-3xl bg-[#0a1f5c] p-6 text-white shadow-xl shadow-blue-900/20">
            <p className="text-lg font-semibold">{t.stillHaveQuestions}</p>
            <p className="mt-1 text-sm text-blue-100/70">{t.consultation}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href={contactHref}
                className="group inline-flex h-11 items-center gap-2 rounded-full bg-red-400 px-5 text-sm font-semibold text-[#0a1f5c] transition hover:bg-red-300"
              >
                {t.contactUs}
                <LuArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45 rtl:-scale-x-100" />
              </Link>
              {phone && (
                <a
                  href={telHref(phone)}
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-white/20 px-5 text-sm font-semibold transition hover:bg-white/10"
                >
                  <LuPhone className="h-4 w-4" />
                  {t.call}
                </a>
              )}
            </div>
          </div>
        </div>

        {/* accordion */}
        <div className="space-y-4">
          {faq.items.map((f, i) => {
            const isOpen = open === i;
            const panelId = `service-faq-${i}`;
            return (
              <div
                key={f._id ?? i}
                className={`rounded-2xl border bg-white transition-all duration-300 ${
                  isOpen
                    ? "border-blue-200 shadow-xl shadow-blue-900/10"
                    : "border-slate-200 hover:border-blue-200"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="flex w-full items-center gap-4 rounded-2xl px-5 py-5 text-start outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold transition-colors ${
                      isOpen
                        ? "bg-[#0a1f5c] text-red-400"
                        : "bg-blue-50 text-blue-700"
                    }`}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="flex-1 font-semibold text-slate-900">
                    {f.question}
                  </span>
                  <LuChevronDown
                    className={`h-5 w-5 shrink-0 transition-transform duration-300 ${
                      isOpen ? "rotate-180 text-blue-600" : "text-slate-400"
                    }`}
                  />
                </button>

                <div
                  id={panelId}
                  className={`grid transition-all duration-300 ${
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 pb-5 ps-19 text-sm leading-relaxed text-slate-500">
                      {f.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Faq;
