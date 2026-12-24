"use client";

import { useState } from "react";
import { LuArrowUpRight, LuChevronDown, LuPhone } from "react-icons/lu";
import { useGetHomeFaqQuery } from "@/store/homeFaqApi";
import BreadcrumbBanner from "@/app/components/BreadcrumbBanner";
import { useLang } from "@/store/useLang";
import { useSite, telHref } from "@/store/settingApi";

const Faq = () => {
  const { site, lang } = useSite();
  const isArabic = lang === "ar";

  // Use the primary phone saved in General Settings, falling back to the
  // alternate phone. Never render an empty or hardcoded telephone link.
  const callHref = [site?.phone, site?.alternatePhone]
    .map((phone) => telHref(phone ?? ""))
    .find((href) => /^tel:\+?\d{3,15}$/.test(href));

  const [activeCategory, setActiveCategory] = useState<string>("all");

  const [open, setOpen] = useState<string | null>(null);

  const { data, isLoading, isError, refetch } = useGetHomeFaqQuery();

  const categories = data?.categories ?? [];

  // Filter questions according to selected category
  const filteredFaqs =
    activeCategory === "all"
      ? categories.flatMap((category) => category.questions)
      : (categories.find((category) => category._id === activeCategory)
          ?.questions ?? []);

  const handleCategoryChange = (categoryId: string) => {
    setActiveCategory(categoryId);
    setOpen(null);
  };

  const t = {
    all: isArabic ? "الكل" : "All",
    faq: isArabic ? "الأسئلة الشائعة" : "FAQ",
    title: isArabic ? "الأسئلة المتكررة" : "Frequently asked questions",
    helpTitle: isArabic
      ? "هل لديك المزيد من الأسئلة؟"
      : "Still have questions?",
    helpDescription: isArabic
      ? "تحدث إلى فريقنا للحصول على استشارة مجانية."
      : "Talk to our team for a free consultation.",
    contact: isArabic ? "اتصل بنا" : "Contact us",
    call: isArabic ? "اتصال" : "Call",
    error: isArabic ? "تعذر تحميل الأسئلة الشائعة" : "Failed to load FAQs.",
    retry: isArabic ? "حاول مرة أخرى" : "Try again",
    empty: isArabic
      ? "لا توجد أسئلة في هذه الفئة."
      : "No questions available in this category.",
  };

  return (
    <section
      dir={isArabic ? "rtl" : "ltr"}
      className="relative overflow-hidden bg-slate-50 py-16 sm:py-24"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 top-0 h-80 w-80 rounded-full bg-blue-200/40 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[380px_1fr] lg:gap-16 lg:px-8">
        {/* Left: Heading and help card */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-slate-800 sm:text-sm">
            <span className="h-0.5 w-8 rounded-full bg-red-400" />

            {data?.label?.[lang] || t.faq}
          </p>

          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-4xl">
            {data?.title?.[lang] || t.title}
          </h2>

          <p className="mt-4 leading-relaxed text-slate-500">
            {data?.description?.[lang]}
          </p>

          {/* Help card */}
          <div className="mt-8 rounded-3xl bg-[#0a1f5c] p-6 text-white shadow-xl shadow-blue-900/20">
            <p className="text-lg font-semibold">{t.helpTitle}</p>

            <p className="mt-1 text-sm text-blue-100/70">{t.helpDescription}</p>

            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href="/contact"
                className="group inline-flex h-11 items-center gap-2 rounded-full bg-red-400 px-5 text-sm font-semibold text-[#0a1f5c] transition hover:bg-red-300"
              >
                {t.contact}

                <LuArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45" />
              </a>

              {callHref && (
                <a
                  href={callHref}
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-white/20 px-5 text-sm font-semibold transition hover:bg-white/10"
                >
                  <LuPhone className="h-4 w-4" />
                  {t.call}
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Right: Categories and FAQ accordion */}
        <div>
          {/* Loading state */}
          {isLoading && (
            <div className="space-y-4" aria-busy="true">
              <div className="mb-6 flex flex-wrap gap-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-10 w-24 animate-pulse rounded-full bg-slate-200"
                  />
                ))}
              </div>

              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-20 animate-pulse rounded-2xl border border-slate-200 bg-white"
                />
              ))}
            </div>
          )}

          {/* Error state */}
          {isError && (
            <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
              <p className="text-sm text-red-500">{t.error}</p>

              <button
                type="button"
                onClick={() => refetch()}
                className="mt-4 rounded-full bg-[#0a1f5c] px-5 py-2 text-sm font-semibold text-white"
              >
                {t.retry}
              </button>
            </div>
          )}

          {!isLoading && !isError && (
            <>
              {/* Dynamic category filters */}
              <div
                role="group"
                aria-label={data?.tabsLabel?.[lang] || t.faq}
                className="mb-6 flex flex-wrap gap-2 sm:gap-3"
              >
                {/* All category */}
                <button
                  type="button"
                  aria-pressed={activeCategory === "all"}
                  onClick={() => handleCategoryChange("all")}
                  className={`rounded-full border px-5 py-2.5 text-sm font-semibold transition-all duration-300 ${
                    activeCategory === "all"
                      ? "border-[#0a1f5c] bg-[#0a1f5c] text-white shadow-md"
                      : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-[#0a1f5c]"
                  }`}
                >
                  {t.all}

                  <span className="ms-2 text-xs opacity-70">
                    {categories.reduce(
                      (total, category) => total + category.questions.length,
                      0,
                    )}
                  </span>
                </button>

                {/* Categories from API */}
                {categories.map((category) => {
                  const isActive = activeCategory === category._id;

                  return (
                    <button
                      key={category._id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleCategoryChange(category._id)}
                      className={`rounded-full border px-5 py-2.5 text-sm font-semibold transition-all duration-300 ${
                        isActive
                          ? "border-[#0a1f5c] bg-[#0a1f5c] text-white shadow-md"
                          : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-[#0a1f5c]"
                      }`}
                    >
                      {category.name[lang]}

                      <span className="ms-2 text-xs opacity-70">
                        {category.questions.length}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Empty state */}
              {filteredFaqs.length === 0 && (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                  <p className="text-sm text-slate-500">{t.empty}</p>
                </div>
              )}

              {/* FAQ accordion */}
              <div className="space-y-4">
                {filteredFaqs.map((faq, index) => {
                  const isOpen = open === faq._id;

                  return (
                    <div
                      key={faq._id}
                      className={`rounded-2xl border bg-white transition-all duration-300 ${
                        isOpen
                          ? "border-blue-200 shadow-xl shadow-blue-900/10"
                          : "border-slate-200 hover:border-blue-200"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setOpen(isOpen ? null : faq._id)}
                        aria-expanded={isOpen}
                        aria-controls={`faq-answer-${faq._id}`}
                        className="flex w-full items-center gap-4 rounded-2xl px-5 py-5 text-start outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                      >
                        {/* Question number */}
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold transition-colors ${
                            isOpen
                              ? "bg-[#0a1f5c] text-red-400"
                              : "bg-blue-50 text-blue-700"
                          }`}
                        >
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        {/* Dynamic question */}
                        <span className="flex-1 font-semibold text-slate-900">
                          {faq.question[lang]}
                        </span>

                        <LuChevronDown
                          className={`h-5 w-5 shrink-0 transition-transform duration-300 ${
                            isOpen
                              ? "rotate-180 text-blue-600"
                              : "text-slate-400"
                          }`}
                        />
                      </button>

                      {/* Dynamic answer */}
                      <div
                        id={`faq-answer-${faq._id}`}
                        aria-hidden={!isOpen}
                        className={`grid transition-all duration-300 ${
                          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                        }`}
                      >
                        <div className="overflow-hidden">
                          <p className="whitespace-pre-line px-5 pb-5 ps-[76px] text-sm leading-relaxed text-slate-500">
                            {faq.answer[lang]}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};

export default Faq;

/* ---------- Banner (switches language with the site toggle) ---------- */

const BANNER = {
  en: {
    eyebrow: "HELP & SUPPORT",
    title: "Frequently Asked ",
    accent: "Questions",
    home: "Home",
    crumb: "FAQs",
  },
  ar: {
    eyebrow: "المساعدة والدعم",
    title: "الأسئلة ",
    accent: "المتكررة",
    home: "الرئيسية",
    crumb: "الأسئلة الشائعة",
  },
} satisfies Record<"en" | "ar", Record<string, string>>;

export const FaqBanner = () => {
  const t = BANNER[useLang()];
  return (
    <BreadcrumbBanner
      eyebrow={t.eyebrow}
      title={t.title}
      accent={t.accent}
      breadcrumb={[{ label: t.home, href: "/" }, { label: t.crumb }]}
      image="/img/breadcrumb/1.png"
    />
  );
};
