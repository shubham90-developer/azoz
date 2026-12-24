"use client";

import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  FiArrowUpRight,
  FiCheckCircle,
  FiChevronDown,
  FiFileText,
  FiMail,
  FiMapPin,
  FiPhone,
  FiX,
} from "react-icons/fi";

import {
  useGetContactPageQuery,
  useSubmitQuotationMutation,
} from "@/store/contactPageApi";

/* ---------- Small pieces ---------- */

const field =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#1a2d5e] focus:ring-2 focus:ring-[#1a2d5e]/20";

const fileField =
  "w-full cursor-pointer rounded-xl border border-dashed border-slate-300 bg-slate-50 p-2.5 text-sm text-slate-600 transition hover:border-red-500 file:mr-4 file:cursor-pointer file:rounded-full file:border-0 file:bg-[#1a2d5e] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-red-500";

const Field = ({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) => (
  <label className="block">
    <span className="mb-1.5 block text-sm font-medium text-slate-700">
      {label}
      {required && <span className="text-red-500"> *</span>}
    </span>
    {children}
  </label>
);

const Select = ({
  name,
  label,
  options,
  placeholder,
  required,
}: {
  name: string;
  label: string;
  options: string[];
  placeholder: string;
  required?: boolean;
}) => (
  <Field label={label} required={required}>
    <div className="relative">
      <select
        name={name}
        required={required}
        defaultValue=""
        className={`${field} appearance-none pe-11`}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <FiChevronDown
        size={18}
        className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-[#1a2d5e]"
      />
    </div>
  </Field>
);

const Section = ({
  step,
  title,
  children,
}: {
  step: number;
  title: string;
  children: React.ReactNode;
}) => (
  <fieldset className="border-t border-slate-100 pt-8 first:border-0 first:pt-0">
    <legend className="flex items-center gap-3 text-base font-bold text-[#0a1f5c]">
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1a2d5e] text-xs font-bold text-white ring-4 ring-red-500/15">
        {step}
      </span>
      {title}
    </legend>
    <div className="mt-5">{children}</div>
  </fieldset>
);

/* ---------- File upload with preview ---------- */

const FileUpload = ({
  name,
  label,
  accept,
  multiple,
  required,
  placeholder,
}: {
  name: string;
  label: string;
  accept: string;
  multiple?: boolean;
  required?: boolean;
  placeholder?: string;
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);

  // Preview URLs are created for images only and cleaned up when files change
  const previews = useMemo(
    () =>
      files.map((file) => ({
        file,
        url: file.type.startsWith("image/") ? URL.createObjectURL(file) : null,
      })),
    [files],
  );

  useEffect(
    () => () => previews.forEach((p) => p.url && URL.revokeObjectURL(p.url)),
    [previews],
  );

  // Clear previews when the form is reset after submit
  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form) return;
    const onReset = () => setFiles([]);
    form.addEventListener("reset", onReset);
    return () => form.removeEventListener("reset", onReset);
  }, []);

  // Keep the real input in sync so the form still holds the same files
  const sync = (next: File[]) => {
    const dt = new DataTransfer();
    next.forEach((f) => dt.items.add(f));
    if (inputRef.current) inputRef.current.files = dt.files;
    setFiles(next);
  };

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    sync(multiple ? [...files, ...picked] : picked);
  };

  return (
    <div>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-slate-700">
          {label}
          {required && <span className="text-red-500"> *</span>}
        </span>
        <input
          ref={inputRef}
          name={name}
          type="file"
          accept={accept}
          multiple={multiple}
          required={required}
          onChange={onChange}
          className={fileField}
        />
      </label>

      {placeholder && (
        <p className="mt-1 text-xs text-slate-500">{placeholder}</p>
      )}
      {previews.length > 0 && (
        <ul className="mt-3 grid grid-cols-3 gap-3">
          {previews.map(({ file, url }, i) => (
            <li
              key={`${file.name}-${file.lastModified}-${i}`}
              className="group relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
            >
              {url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={url}
                  alt={file.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 p-2 text-center">
                  <FiFileText size={26} className="text-[#1a2d5e]" />
                  <span className="line-clamp-2 break-all text-[11px] font-medium text-slate-600">
                    {file.name}
                  </span>
                </div>
              )}

              <button
                type="button"
                aria-label={`Remove ${file.name}`}
                onClick={() => sync(files.filter((_, idx) => idx !== i))}
                className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white shadow transition hover:bg-red-600"
              >
                <FiX size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

/* Subscribe to the existing LanguageToggle's HTML language attribute. */
const subscribeLanguage = (notify: () => void) => {
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"],
  });
  return () => observer.disconnect();
};
const getLanguage = (): "en" | "ar" =>
  document.documentElement.lang === "ar" ? "ar" : "en";
const getServerLanguage = (): "en" | "ar" => "en";

/* ---------- Page ---------- */

const Contact = () => {
  const {
    data: pageContent,
    isLoading,
    isError,
    refetch,
  } = useGetContactPageQuery();
  const lang = useSyncExternalStore(
    subscribeLanguage,
    getLanguage,
    getServerLanguage,
  );
  const ar = lang === "ar";
  const [submit, { isLoading: submitting }] = useSubmitQuotationMutation();
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    data.set("language", lang);
    setSent(false);
    setError("");
    for (const key of ["floorPlan", "sitePhotos"]) {
      const files = data
        .getAll(key)
        .filter((v): v is File => v instanceof File && !!v.name);
      if (
        files.length > (key === "floorPlan" ? 1 : 5) ||
        files.some((f) => f.size > 10 * 1024 * 1024)
      ) {
        setError(
          ar
            ? "يمكن رفع مخطط واحد وخمس صور بحد أقصى 10 ميغابايت لكل ملف."
            : "Upload at most one floor plan and five photos, each up to 10 MB.",
        );
        return;
      }
      data.delete(key);
      files.forEach((f) => data.append(key, f));
    }
    try {
      await submit(data).unwrap();
      form.reset();
      setSent(true);
    } catch (err) {
      const response = err as {
        data?: { message?: string; errors?: { message: string }[] };
      };
      setError(
        response.data?.message ||
          response.data?.errors?.map((x) => x.message).join(", ") ||
          (ar
            ? "تعذر إرسال الطلب. يرجى المحاولة مرة أخرى."
            : "Unable to submit quotation. Please try again."),
      );
    }
  };
  if (isLoading)
    return (
      <div className="py-20 text-center">
        {ar
          ? "جارٍ تحميل معلومات الاتصال..."
          : "Loading contact information..."}
      </div>
    );
  if (isError || !pageContent)
    return (
      <div className="py-20 text-center">
        {ar
          ? "تعذر تحميل معلومات الاتصال."
          : "Unable to load contact information."}{" "}
        <button onClick={() => refetch()} className="underline">
          {ar ? "إعادة المحاولة" : "Retry"}
        </button>
      </div>
    );
  const content = ar ? (pageContent.ar ?? pageContent) : pageContent;
  const catalogue = pageContent.catalogue?.[lang];
  const INFO = [
    {
      icon: FiMapPin,
      label: content.locationLabel,
      value: content.address,
      href: `https://maps.google.com/?q=${encodeURIComponent(content.address)}`,
      external: true,
    },
    {
      icon: FiMail,
      label: content.emailLabel,
      value: content.email,
      href: `mailto:${content.email}`,
      external: false,
    },
    {
      icon: FiPhone,
      label: content.phoneLabel,
      value: content.phone,
      href: `tel:${content.phone.replace(/\s/g, "")}`,
      external: false,
    },
  ];
  const f = Object.fromEntries(
    Object.entries(content.fields).map(([key, value]) => [
      key,
      {
        ...value,
        required:
          pageContent.fields[key as keyof typeof pageContent.fields].required,
      },
    ]),
  ) as typeof content.fields;

  return (
    <section
      lang={lang}
      dir={ar ? "rtl" : "ltr"}
      className="relative overflow-hidden bg-slate-50 py-16 sm:py-24"
    >
      {/* soft background glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full bg-blue-300/30 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-red-200/40 blur-3xl"
      />

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        {/* Header */}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-red-400 sm:text-sm">
              <span className="h-0.5 w-8 rounded-full bg-red-400" />
              {content.eyebrow}
              <span className="h-0.5 w-8 rounded-full bg-red-400" />
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
              {content.heading}
            </h2>
            <p className="mt-3 text-sm text-slate-500">{content.description}</p>
          </div>
        </div>

        {catalogue?.url && (
          <a
            href={catalogue.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-3 rounded-full bg-[#1a2d5e] px-6 py-3 text-sm font-semibold text-white hover:bg-red-600"
          >
            <FiFileText size={20} />
            {pageContent.catalogueLabel?.[lang] ||
              (ar ? "تحميل الكتالوج" : "Download Catalogue")}
          </a>
        )}
        {/* Info cards */}
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {INFO.map(({ icon: Icon, label, value, href, external }) => (
            <a
              key={href}
              href={href}
              target={external ? "_blank" : undefined}
              rel={external ? "noreferrer" : undefined}
              className="group flex items-center gap-4 rounded-3xl border border-slate-200 border-b-red-500 bg-white p-5 shadow-sm outline-none transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-900/10 focus-visible:ring-2 focus-visible:ring-[#1a2d5e]"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#1a2d5e] text-white transition-colors group-hover:bg-red-500">
                <Icon size={20} />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-semibold uppercase tracking-widest text-red-500">
                  {label}
                </span>
                <span className="mt-1 block wrap-break-word text-sm font-semibold leading-snug text-slate-900">
                  {value}
                </span>
              </span>
            </a>
          ))}
        </div>

        {/* Map */}
        <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-slate-200 shadow-sm">
          <iframe
            title={ar ? "موقعنا" : "Our location"}
            src={content.mapEmbedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="block h-72 w-full border-0 sm:h-96"
          />
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="mt-6 space-y-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10"
        >
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#0a1f5c]">
              {content.formTitle}
              <span className="mt-2 block h-1 w-12 rounded-full bg-red-500" />
            </h2>
            <p className="mt-4 text-sm text-slate-600">
              {content.formDescription}
            </p>
          </div>

          <Section step={1} title={content.sections[0]}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={f.fullName.label} required={f.fullName.required}>
                <input
                  name="fullName"
                  required={f.fullName.required}
                  placeholder={f.fullName.placeholder}
                  className={field}
                />
              </Field>
              <Field
                label={f.companyName.label}
                required={f.companyName.required}
              >
                <input
                  name="companyName"
                  required={f.companyName.required}
                  placeholder={f.companyName.placeholder}
                  className={field}
                />
              </Field>
              <Field label={f.mobile.label} required={f.mobile.required}>
                <input
                  name="mobile"
                  required={f.mobile.required}
                  type="tel"
                  inputMode="tel"
                  pattern="[+0-9\s\-]{9,20}"
                  title="Enter a valid mobile number, for example +971 50 000 0000"
                  placeholder={f.mobile.placeholder}
                  className={field}
                />
              </Field>
              <Field label={f.email.label} required={f.email.required}>
                <input
                  name="email"
                  required={f.email.required}
                  type="email"
                  placeholder={f.email.placeholder}
                  className={field}
                />
              </Field>
              <div className="sm:col-span-2">
                <Select
                  name="location"
                  label={f.location.label}
                  required={f.location.required}
                  placeholder={f.location.placeholder}
                  options={content.options.location}
                />
              </div>
            </div>
          </Section>

          <Section step={2} title={content.sections[1]}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                name="projectType"
                label={f.projectType.label}
                required={f.projectType.required}
                placeholder={f.projectType.placeholder}
                options={content.options.projectType}
              />
              <Select
                name="operableWallSystem"
                label={f.operableWallSystem.label}
                required={f.operableWallSystem.required}
                placeholder={f.operableWallSystem.placeholder}
                options={content.options.operableWallSystem}
              />
            </div>
          </Section>

          <Section step={3} title={content.sections[2]}>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label={f.width.label} required={f.width.required}>
                <input
                  name="width"
                  required={f.width.required}
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder={f.width.placeholder}
                  className={field}
                />
              </Field>
              <Field label={f.height.label} required={f.height.required}>
                <input
                  name="height"
                  required={f.height.required}
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder={f.height.placeholder}
                  className={field}
                />
              </Field>
              <Field label={f.area.label} required={f.area.required}>
                <input
                  name="area"
                  required={f.area.required}
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder={f.area.placeholder}
                  className={field}
                />
              </Field>
            </div>
          </Section>

          <Section step={4} title={content.sections[3]}>
            <Select
              name="timeline"
              label={f.timeline.label}
              required={f.timeline.required}
              placeholder={f.timeline.placeholder}
              options={content.options.timeline}
            />
          </Section>

          <Section step={5} title={content.sections[4]}>
            <div className="grid gap-6 sm:grid-cols-2">
              <FileUpload
                name="floorPlan"
                label={f.floorPlan.label}
                required={f.floorPlan.required}
                placeholder={f.floorPlan.placeholder}
                accept=".pdf,.dwg,.dxf,image/jpeg,image/png,image/webp,image/gif"
              />
              <FileUpload
                name="sitePhotos"
                label={f.sitePhotos.label}
                required={f.sitePhotos.required}
                placeholder={f.sitePhotos.placeholder}
                accept="image/jpeg,image/png,image/webp,image/gif"
                multiple
              />
              <div className="sm:col-span-2">
                <Field label={f.details.label} required={f.details.required}>
                  <textarea
                    name="details"
                    required={f.details.required}
                    rows={5}
                    placeholder={f.details.placeholder}
                    className={`${field} resize-none`}
                  />
                </Field>
              </div>
            </div>
          </Section>

          {/* Submit */}
          <div className="flex flex-col items-center gap-4 border-t border-slate-100 pt-8">
            <button
              type="submit"
              disabled={submitting}
              className="group inline-flex h-14 items-center gap-4 rounded-full bg-[#1a2d5e] ps-8 pe-2 text-sm font-semibold text-white shadow-lg shadow-blue-900/20 outline-none transition hover:bg-[#0a35a8] focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
            >
              {submitting
                ? ar
                  ? "جارٍ الإرسال..."
                  : "Submitting..."
                : content.submitLabel}
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-red-500 text-white transition-all duration-300 group-hover:rotate-45 group-hover:bg-red-600 motion-reduce:transition-none">
                <FiArrowUpRight size={18} />
              </span>
            </button>

            {error && (
              <p role="alert" className="text-sm text-red-600">
                {error}
              </p>
            )}
            <p
              role="status"
              className={`flex items-center gap-2 text-sm font-medium text-emerald-600 transition-opacity ${
                sent ? "opacity-100" : "opacity-0"
              }`}
            >
              <FiCheckCircle size={16} />
              {content.successMessage}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
};

export default Contact;
