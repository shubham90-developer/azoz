"use client";

import { useGetIndustryByIdQuery } from "@/store/industriesApi";
import type { Localized } from "@/store/bannerApi";
import { useLang } from "@/store/useLang";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useGetServicesQuery } from "@/store/servicesApi";
import { useSite, telHref } from "@/store/settingApi";
import { ServiceIconGlyph } from "@/app/services/lib/serviceIcons";
import { BsArrowUpRight } from "react-icons/bs";
import { LuBuilding2, LuCheck, LuPhone } from "react-icons/lu";

// Preserve legacy numeric links created by the former static industry list.
const LEGACY_SLUGS: Record<string, string> = {
  "1": "corporate-offices",
  "2": "healthcare",
  "3": "education",
  "4": "manufacturing",
  "5": "retail-malls",
  "6": "hospitality",
};

const IndustryDetails = () => {
  const lang = useLang();
  const params = useParams<{ id: string }>();
  const id = typeof params?.id === "string" ? params.id : "";
  const queryId = LEGACY_SLUGS[id] || id;
  const {
    currentData: industry,
    isLoading,
    isFetching,
    isError,
  } = useGetIndustryByIdQuery(queryId, { skip: !queryId });
  const {
    currentData: serviceList,
    isFetching: servicesLoading,
    isError: servicesError,
  } = useGetServicesQuery(lang, { skip: !industry?.serviceIds?.length });
  const { site } = useSite();
  const tr = (value?: Localized) =>
    value?.[lang] || value?.en || value?.ar || "";
  if (!industry) {
    return (
      <section className="mx-auto max-w-screen-2xl px-4 py-16 text-center text-slate-500">
        <p role={isError ? "alert" : "status"}>
          {isLoading || isFetching
            ? lang === "ar"
              ? "جارٍ التحميل…"
              : "Loading industry…"
            : lang === "ar"
              ? "هذا القطاع غير متاح."
              : "This industry is unavailable."}
        </p>
        <Link
          href="/industries"
          className="mt-4 inline-block font-semibold text-[#0a1f5c]"
        >
          Back to Industries
        </Link>
      </section>
    );
  }
  const needs = industry.needs.map(tr).filter(Boolean);
  const services = industry.serviceIds.flatMap((serviceId) => {
    const service = serviceList?.find(
      (item) => item._id === serviceId || item.slug === serviceId,
    );
    return service ? [service] : [];
  });
  const title = tr(industry.title);
  return (
    <>
      {/* ───── hero ───── */}
      <section className="relative overflow-hidden bg-white">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-200/50 blur-3xl" />
          <div className="absolute -right-24 top-1/4 h-96 w-96 rounded-full bg-indigo-200/50 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-screen-2xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
            {/* content */}
            <div>
              <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-slate-800 sm:text-sm">
                <span className="h-0.5 w-8 rounded-full bg-amber-400" />
                Industries we serve
              </p>
              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-4xl xl:text-5xl">
                Facility services for{" "}
                <span className="bg-linear-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  {title}
                </span>
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">
                {tr(industry.description) || tr(industry.summary)}
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link
                  href="/contact"
                  className="group inline-flex h-12 items-center gap-3 rounded-full bg-[#0a1f5c] pl-7 pr-2 text-sm font-semibold text-white shadow-lg shadow-blue-900/25 outline-none transition hover:bg-[#0d2a7a] focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                >
                  Get a free quote
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-400 text-[#0a1f5c] transition-transform group-hover:rotate-45 motion-reduce:transition-none">
                    <BsArrowUpRight className="h-4 w-4" />
                  </span>
                </Link>
                {site?.phone && (
                  <a
                    href={telHref(site.phone)}
                    className="inline-flex h-12 items-center gap-2 rounded-full border border-slate-300 bg-white px-7 text-sm font-semibold text-slate-700 outline-none transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                  >
                    <LuPhone className="h-4 w-4" />
                    Call us
                  </a>
                )}
              </div>
            </div>

            {/* image (gradient shows if the photo is missing) */}
            <div className="relative mx-auto w-full max-w-xl">
              <div className="absolute -bottom-4 -right-4 h-full w-full rounded-4xl border-2 border-blue-200" />
              <div className="relative aspect-4/3 overflow-hidden rounded-4xl bg-linear-to-br from-sky-600 to-blue-800 shadow-2xl shadow-blue-900/20">
                <div
                  className="absolute inset-0 bg-cover bg-center"
                  style={{
                    backgroundImage: industry.image?.url
                      ? `url(${JSON.stringify(industry.image.url)})`
                      : undefined,
                  }}
                />
                <div className="absolute inset-0 bg-linear-to-t from-slate-950/50 via-transparent to-transparent" />
                <span className="absolute left-5 top-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/30 bg-white/15 text-white backdrop-blur-md">
                  <LuBuilding2 className="h-6 w-6" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───── needs + services ───── */}
      <section className="bg-slate-50 py-16 sm:py-24">
        <div className="mx-auto grid max-w-screen-2xl gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:gap-20 lg:px-8">
          <div>
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-slate-800 sm:text-sm">
              <span className="h-0.5 w-8 rounded-full bg-amber-400" />
              What you need
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-4xl">
              Built around your workplace
            </h2>
            {!needs.length && (
              <p className="mt-6 text-sm text-slate-500">
                {lang === "ar"
                  ? "لا توجد تفاصيل إضافية."
                  : "No additional details available."}
              </p>
            )}
            <ul className="mt-8 space-y-4">
              {needs.map((n, i) => (
                <li
                  key={i}
                  className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0a1f5c] text-amber-400">
                    <LuCheck className="h-4 w-4" strokeWidth={3} />
                  </span>
                  <span className="text-slate-700">{n}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-slate-800 sm:text-sm">
              <span className="h-0.5 w-8 rounded-full bg-amber-400" />
              How we help
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-4xl">
              Services we provide
            </h2>
            {!services.length && (
              <p className="mt-6 text-sm text-slate-500">
                {servicesLoading
                  ? "Loading services…"
                  : servicesError
                    ? "Unable to load related services."
                    : "No related services available."}
              </p>
            )}
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {services.map((service) => (
                <Link
                  key={service._id}
                  href={`/services/${encodeURIComponent(service.slug)}/${encodeURIComponent(service._id)}`}
                  className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm outline-none transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-900/10 focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 transition-colors group-hover:bg-[#0a1f5c] group-hover:text-amber-400">
                    <ServiceIconGlyph
                      name={service.card.icon}
                      className="h-5 w-5"
                    />
                  </span>
                  <span className="flex-1 font-semibold text-slate-900">
                    {service.card.title}
                  </span>
                  <BsArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:rotate-45 group-hover:text-amber-500" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ───── CTA ───── */}
      <section className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
          <div className="relative flex flex-col items-center justify-between gap-6 overflow-hidden rounded-4xl bg-[#0a1f5c] px-8 py-12 text-center sm:flex-row sm:px-12 sm:text-left">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-amber-400/20 blur-3xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-20 left-10 h-64 w-64 rounded-full bg-blue-500/30 blur-3xl"
            />
            <div className="relative">
              <h3 className="text-2xl font-bold text-white sm:text-3xl">
                Need services for your workplace?
              </h3>
              <p className="mt-2 text-blue-100/70">
                Tell us about your premises and we&apos;ll prepare a tailored
                plan.
              </p>
            </div>
            <Link
              href="/contact"
              className="group relative inline-flex h-12 shrink-0 items-center gap-3 rounded-full bg-amber-400 pl-7 pr-2 text-sm font-semibold text-[#0a1f5c] outline-none transition hover:bg-amber-300 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a1f5c]"
            >
              Get a free quote
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0a1f5c] text-amber-400 transition-transform group-hover:rotate-45 motion-reduce:transition-none">
                <BsArrowUpRight className="h-4 w-4" />
              </span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};

export default IndustryDetails;
