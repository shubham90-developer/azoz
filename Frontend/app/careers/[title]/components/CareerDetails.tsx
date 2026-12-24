"use client";

import { useGetCareerByIdQuery } from "@/store/careersApi";
import { useSubmitCareerApplicationMutation } from "@/store/careerApplicationsApi";
import type { Lang, Localized } from "@/store/bannerApi";
import { useLang } from "@/store/useLang";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  BsArrowUpRight,
  BsBriefcase,
  BsCashStack,
  BsCheck2,
  BsClock,
  BsPeople,
} from "react-icons/bs";

const MAX_FILE_MB = 5;

// Static UI copy stays in the component; only job content comes from the API.
const COPY = {
  loading: { en: "Loading job…", ar: "جارٍ تحميل الوظيفة…" },
  jobUnavailable: {
    en: "This job is no longer available.",
    ar: "هذه الوظيفة لم تعد متاحة.",
  },
  back: { en: "Back to Careers", ar: "العودة إلى الوظائف" },
  post: { en: "Post", ar: "المسمى الوظيفي" },
  status: { en: "Status", ar: "نوع الدوام" },
  salary: { en: "Salary", ar: "الراتب" },
  vacancies: { en: "No. of Vacancies", ar: "عدد الوظائف الشاغرة" },
  overview: { en: "Job Overview", ar: "نبذة عن الوظيفة" },
  experience: { en: "Experience", ar: "الخبرة" },
  requirements: { en: "Requirements", ar: "المتطلبات" },
  qualifications: { en: "Qualifications", ar: "المؤهلات" },
  responsibilities: { en: "Responsibilities", ar: "المسؤوليات" },
  apply: { en: "Apply Now", ar: "قدّم طلبك الآن" },
  required: {
    en: "Fields marked * are required.",
    ar: "الحقول المميزة بعلامة * إلزامية.",
  },
  fullName: { en: "Full name *", ar: "الاسم الكامل *" },
  email: { en: "Email *", ar: "البريد الإلكتروني *" },
  phone: { en: "Phone *", ar: "رقم الهاتف *" },
  resume: {
    en: `Resume * (PDF or Word, max ${MAX_FILE_MB} MB)`,
    ar: `السيرة الذاتية * (PDF أو Word، بحد أقصى ${MAX_FILE_MB} ميجابايت)`,
  },
  chooseFile: { en: "Choose file", ar: "اختر ملفاً" },
  noFile: { en: "No file chosen", ar: "لم يتم اختيار ملف" },
  coverLetter: { en: "Cover letter", ar: "خطاب التقديم" },
  sending: { en: "Sending...", ar: "جارٍ الإرسال..." },
  submitted: { en: "Application Submitted", ar: "تم تقديم الطلب" },
  submit: { en: "Submit Application", ar: "إرسال الطلب" },
  success: {
    en: "Your application has been sent.",
    ar: "تم إرسال طلب التوظيف بنجاح.",
  },
  positionUnavailable: {
    en: "This position is not available.",
    ar: "هذه الوظيفة غير متاحة.",
  },
  invalidName: {
    en: "Enter a full name between 2 and 120 characters.",
    ar: "أدخل اسماً كاملاً يتراوح طوله بين حرفين و120 حرفاً.",
  },
  invalidEmail: {
    en: "Enter a valid email address.",
    ar: "أدخل عنوان بريد إلكتروني صالحاً.",
  },
  invalidPhone: {
    en: "Enter a valid phone number with 7–15 digits.",
    ar: "أدخل رقم هاتف صالحاً يتكون من 7 إلى 15 رقماً.",
  },
  resumeRequired: {
    en: "Please upload your resume.",
    ar: "يرجى إرفاق سيرتك الذاتية.",
  },
  invalidFile: {
    en: "Please upload a PDF or Word file.",
    ar: "يرجى إرفاق ملف PDF أو Word صالح.",
  },
  fileTooLarge: {
    en: `File must be ${MAX_FILE_MB} MB or smaller.`,
    ar: `يجب ألا يتجاوز حجم الملف ${MAX_FILE_MB} ميجابايت.`,
  },
  invalidMessage: {
    en: "Cover letter must be 5000 characters or fewer.",
    ar: "يجب ألا يتجاوز خطاب التقديم 5000 حرف.",
  },
  duplicate: {
    en: "You have already applied for this position.",
    ar: "لقد سبق لك التقدم لهذه الوظيفة.",
  },
  rateLimited: {
    en: "Too many attempts. Please try again later.",
    ar: "عدد المحاولات كبير جداً. يرجى المحاولة مرة أخرى لاحقاً.",
  },
  invalidApplication: {
    en: "Please check your application details and try again.",
    ar: "يرجى التحقق من بيانات طلب التوظيف والمحاولة مرة أخرى.",
  },
  submitFailed: {
    en: "Your application could not be sent. Please try again.",
    ar: "تعذر إرسال طلب التوظيف. يرجى المحاولة مرة أخرى.",
  },
} as const;

type CopyKey = keyof typeof COPY;
type FormError = { key: CopyKey; serverMessage?: string };

const inputClass =
  "w-full rounded-lg border border-blue-100 bg-blue-50/50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#1d3fbb] focus:bg-white focus:ring-2 focus:ring-[#1d3fbb]/20";

const Heading = ({ children }: { children: React.ReactNode }) => (
  <h2 className="flex items-center gap-3 text-xl font-extrabold text-[#1d3fbb]">
    {children}
  </h2>
);

// Keep error keys in state so messages already on screen also switch language.
const getApplicationError = (error: unknown): FormError => {
  if (typeof error === "object" && error !== null) {
    const result = error as {
      status?: number | string;
      data?: { message?: unknown };
    };
    const serverMessage =
      typeof result.data?.message === "string"
        ? result.data.message
        : undefined;
    const errorResult = (key: CopyKey): FormError => ({ key, serverMessage });

    switch (result.status) {
      case 409:
        return errorResult("duplicate");
      case 413:
        return errorResult("fileTooLarge");
      case 404:
        return errorResult("positionUnavailable");
      case 429:
        return errorResult("rateLimited");
      case 400:
      case 422:
        if (serverMessage === "Resume is required.")
          return errorResult("resumeRequired");
        if (
          serverMessage === "Upload a PDF, DOC or DOCX resume." ||
          serverMessage ===
            "Upload a valid PDF, DOC or DOCX file (maximum 5 MB)."
        ) {
          return errorResult("invalidFile");
        }
        if (
          serverMessage === "Invalid phone number" ||
          serverMessage === "Phone number must contain 7–15 digits"
        ) {
          return errorResult("invalidPhone");
        }
        return errorResult("invalidApplication");
      default:
        return errorResult("submitFailed");
    }
  }
  return { key: "submitFailed" };
};

// Support Arabic/Persian numerals in international telephone numbers.
const normalizePhone = (value: string) =>
  value
    .replace(/[٠-٩۰-۹]/g, (digit) =>
      String(
        digit.charCodeAt(0) >= 0x06f0
          ? digit.charCodeAt(0) - 0x06f0
          : digit.charCodeAt(0) - 0x0660,
      ),
    )
    .trim();

const ApplyForm = ({
  careerId,
  position,
  lang,
}: {
  careerId: string;
  position: string;
  lang: Lang;
}) => {
  const t = (key: CopyKey) => COPY[key][lang];
  const [submitApplication, { isLoading }] =
    useSubmitCareerApplicationMutation();
  const [submitted, setSubmitted] = useState(false);
  const [fileError, setFileError] = useState<CopyKey | null>(null);
  const [fileName, setFileName] = useState("");
  const [submitError, setSubmitError] = useState<FormError | null>(null);
  const inFlight = useRef(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (inFlight.current || isLoading || submitted) return;

    const form = e.currentTarget;
    const data = new FormData(form);
    const str = (key: string) => {
      const value = data.get(key);
      return typeof value === "string" ? value.trim() : "";
    };
    const name = str("name");
    const email = str("email");
    const phone = normalizePhone(str("phone"));
    const message = str("message");
    const resume = data.get("resume");

    setFileError(null);
    setSubmitError(null);

    if (!careerId) {
      setSubmitError({ key: "positionUnavailable" });
      return;
    }
    if (name.length < 2 || name.length > 120) {
      setSubmitError({ key: "invalidName" });
      return;
    }
    if (
      !email ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      setSubmitError({ key: "invalidEmail" });
      return;
    }
    const phoneDigits = phone.replace(/\D/g, "").length;
    if (
      !/^\+?[0-9\s()-]+$/.test(phone) ||
      phoneDigits < 7 ||
      phoneDigits > 15 ||
      phone.length > 40
    ) {
      setSubmitError({ key: "invalidPhone" });
      return;
    }
    if (!(resume instanceof File) || resume.size === 0) {
      setFileError("resumeRequired");
      return;
    }
    if (!/\.(pdf|docx?)$/i.test(resume.name)) {
      setFileError("invalidFile");
      return;
    }
    if (resume.size > MAX_FILE_MB * 1024 * 1024) {
      setFileError("fileTooLarge");
      return;
    }
    if (message.length > 5000) {
      setSubmitError({ key: "invalidMessage" });
      return;
    }

    inFlight.current = true;

    try {
      // Job ID comes from the selected backend record, not the editable form.
      await submitApplication({
        careerId,
        name,
        email,
        phone,
        message,
        resume,
      }).unwrap();
      form.reset();
      setFileName("");
      setSubmitted(true);
    } catch (error) {
      // On failure preserve the candidate's form values so they can retry.
      setSubmitError(getApplicationError(error));
    } finally {
      inFlight.current = false;
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={isLoading}
      onChange={() => {
        if (submitted) setSubmitted(false);
        if (submitError) setSubmitError(null);
      }}
      className="overflow-hidden rounded-2xl border-t-4 border-red-600 bg-white shadow-xl shadow-blue-900/10"
    >
      <div className="bg-[#1d3fbb] px-6 py-5 text-white">
        <h2 className="text-xl font-extrabold">{t("apply")}</h2>
        <p className="mt-1 text-sm text-blue-100">{t("required")}</p>
      </div>
      <div className="space-y-4 p-6">
        <input type="hidden" name="position" value={position} />

        <label className="block space-y-1.5 text-sm font-medium text-slate-700">
          <span>{t("fullName")}</span>
          <input
            name="name"
            required
            autoComplete="name"
            minLength={2}
            maxLength={120}
            disabled={isLoading}
            className={inputClass}
          />
        </label>

        <label className="block space-y-1.5 text-sm font-medium text-slate-700">
          <span>{t("email")}</span>
          <input
            name="email"
            type="email"
            dir="ltr"
            required
            autoComplete="email"
            maxLength={254}
            disabled={isLoading}
            className={inputClass}
          />
        </label>

        <label className="block space-y-1.5 text-sm font-medium text-slate-700">
          <span>{t("phone")}</span>
          <input
            name="phone"
            type="tel"
            dir="ltr"
            required
            autoComplete="tel"
            maxLength={40}
            disabled={isLoading}
            className={inputClass}
          />
        </label>

        <label className="block space-y-1.5 text-sm font-medium text-slate-700">
          <span>{t("resume")}</span>
          <input
            name="resume"
            type="file"
            required
            accept=".pdf,.doc,.docx"
            disabled={isLoading}
            onChange={(e) => {
              setFileName(e.currentTarget.files?.[0]?.name ?? "");
              setFileError(null);
            }}
            className="peer sr-only"
            aria-label={t("resume")}
          />
          <span
            className={`${inputClass} flex cursor-pointer items-center gap-3 peer-focus-visible:ring-2 peer-focus-visible:ring-[#1d3fbb] peer-disabled:cursor-not-allowed peer-disabled:opacity-60`}
          >
            <span className="shrink-0 rounded-full bg-[#1d3fbb] px-3 py-1 text-xs font-semibold text-white">
              {t("chooseFile")}
            </span>
            <span className="min-w-0 truncate" dir="auto" title={fileName}>
              {fileName || t("noFile")}
            </span>
          </span>
        </label>
        {fileError && (
          <p role="alert" className="text-sm text-red-600">
            {t(fileError)}
          </p>
        )}

        <label className="block space-y-1.5 text-sm font-medium text-slate-700">
          <span>{t("coverLetter")}</span>
          <textarea
            name="message"
            rows={4}
            maxLength={5000}
            disabled={isLoading}
            className={`${inputClass} resize-y`}
          />
        </label>

        <button
          type="submit"
          disabled={isLoading || submitted}
          className="group inline-flex h-12 w-full items-center justify-between rounded-lg bg-slate-900 cursor-pointer ps-5 pe-2 text-sm font-semibold text-white transition hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-[#1d3fbb] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? t("sending") : submitted ? t("submitted") : t("submit")}
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-white text-red-600 transition-transform group-hover:rotate-45">
            <BsArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </button>

        <p aria-live="polite" className="text-sm">
          {submitted && <span className="text-green-700">{t("success")}</span>}
          {submitError && (
            <span role="alert" className="text-red-600">
              {lang === "en" && submitError.serverMessage
                ? submitError.serverMessage
                : t(submitError.key)}
            </span>
          )}
        </p>
      </div>
    </form>
  );
};

const CareerDetails = () => {
  const lang = useLang();
  const t = (key: CopyKey) => COPY[key][lang];
  const dir = lang === "ar" ? "rtl" : "ltr";
  const params = useParams<{ title: string }>();
  const slug = typeof params?.title === "string" ? params.title : "";
  const {
    currentData: job,
    isLoading,
    isFetching,
    isError,
  } = useGetCareerByIdQuery(slug, { skip: !slug });
  const tr = (value?: Localized) =>
    value?.[lang]?.trim() || value?.en?.trim() || value?.ar?.trim() || "";
  if (!job) {
    return (
      <section
        lang={lang}
        dir={dir}
        className="mx-auto max-w-6xl px-4 py-16 text-center text-slate-500"
      >
        <p role={isError ? "alert" : "status"}>
          {isLoading || isFetching ? t("loading") : t("jobUnavailable")}
        </p>
        <Link
          href="/careers"
          className="mt-4 inline-block font-semibold text-[#0a1f5c]"
        >
          {t("back")}
        </Link>
      </section>
    );
  }
  const INFO = [
    { icon: BsBriefcase, value: tr(job.title), label: t("post"), id: "post" },
    {
      icon: BsClock,
      value: tr(job.employmentType),
      label: t("status"),
      id: "status",
    },
    {
      icon: BsCashStack,
      value: tr(job.salary) || "—",
      label: t("salary"),
      id: "salary",
    },
    {
      icon: BsPeople,
      value: String(job.vacancies),
      label: t("vacancies"),
      id: "vacancies",
    },
  ];
  const OVERVIEW = job.overview.length
    ? job.overview.map(tr).filter(Boolean)
    : [tr(job.summary)].filter(Boolean);
  const LISTS = [
    {
      title: t("experience"),
      id: "experience",
      items: job.experience.map(tr).filter(Boolean),
    },
    {
      title: t("requirements"),
      id: "requirements",
      items: job.requirements.map(tr).filter(Boolean),
    },
    {
      title: t("qualifications"),
      id: "qualifications",
      items: job.qualifications.map(tr).filter(Boolean),
    },
    {
      title: t("responsibilities"),
      id: "responsibilities",
      items: job.responsibilities.map(tr).filter(Boolean),
    },
  ].filter((list) => list.items.length > 0);
  return (
    <section lang={lang} dir={dir} className="bg-slate-50 pb-16">
      {/* Info strip, overlapping the banner */}
      <div className="relative mx-auto -mt-14 max-w-6xl px-4 sm:px-8 xl:px-0">
        <dl className="grid gap-px overflow-hidden rounded-2xl border-b-4 border-red-600 bg-blue-100 shadow-xl shadow-blue-900/10 sm:grid-cols-2 lg:grid-cols-4">
          {INFO.map(({ icon: Icon, value, label, id }) => (
            <div key={id} className="flex items-center gap-4 bg-white p-5">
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
            <Heading>{t("overview")}</Heading>
            <p className="text-sm font-medium text-indigo-600">
              {tr(job.location)}
            </p>
            {OVERVIEW.map((text, i) => (
              <p key={i} className="text-sm leading-7 text-slate-600">
                {text}
              </p>
            ))}
          </div>

          {LISTS.map((list) => (
            <div
              key={list.id}
              className="space-y-5 rounded-2xl bg-white p-6 ring-1 ring-blue-100"
            >
              <Heading>{list.title}</Heading>
              <ul className="grid gap-3 sm:grid-cols-2">
                {list.items.map((item, i) => (
                  <li
                    key={i}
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
          <ApplyForm
            key={job._id}
            careerId={job._id}
            position={tr(job.title)}
            lang={lang}
          />
        </aside>
      </div>
    </section>
  );
};

export default CareerDetails;
