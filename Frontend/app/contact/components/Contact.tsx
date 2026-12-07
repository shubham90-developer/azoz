"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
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

/* ---------- Config (PLACEHOLDERS: replace with your real details) ---------- */

const CONTACT_EMAIL = "info@yourcompany.com";
const PHONE = "+971 50 000 0000";
const ADDRESS = "Business Bay, Dubai, United Arab Emirates";
const MAP_SRC = `https://maps.google.com/maps?q=${encodeURIComponent(ADDRESS)}&z=14&output=embed`;

const INFO = [
  {
    icon: FiMapPin,
    label: "Location",
    value: ADDRESS,
    href: `https://maps.google.com/?q=${encodeURIComponent(ADDRESS)}`,
  },
  {
    icon: FiMail,
    label: "Email address",
    value: CONTACT_EMAIL,
    href: `mailto:${CONTACT_EMAIL}`,
  },
  {
    icon: FiPhone,
    label: "Contact no.",
    value: PHONE,
    href: `tel:${PHONE.replace(/\s/g, "")}`,
  },
];

const EMIRATES = [
  "Abu Dhabi",
  "Dubai",
  "Sharjah",
  "Ajman",
  "Ras Al Khaimah",
  "Fujairah",
  "Al Ain",
];
const PROJECT_TYPES = [
  "Commercial",
  "Hospitality",
  "Education",
  "Residential",
  "Industrial",
];
const SYSTEMS = [
  "Manual operable wall",
  "Motorised operable wall",
  "Glass operable wall",
  "Acoustic sliding partition",
];
const TIMELINES = [
  "Immediate requirement",
  "Within 1 month",
  "1 to 3 months",
  "Planning stage",
];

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
        className={`${field} appearance-none pr-11`}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <FiChevronDown
        size={18}
        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#1a2d5e]"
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
}: {
  name: string;
  label: string;
  accept: string;
  multiple?: boolean;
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
        </span>
        <input
          ref={inputRef}
          name={name}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={onChange}
          className={fileField}
        />
      </label>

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

/* ---------- Page ---------- */

const Contact = () => {
  const [sent, setSent] = useState(false);

  // No backend: opens the visitor's mail app with the text fields filled in.
  // File names are listed in the email, but the files themselves cannot be
  // attached this way, they need an API.
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);

    const lines: string[] = [];
    data.forEach((value, key) => {
      const name = key.replace(/([A-Z])/g, " $1").toLowerCase();
      if (value instanceof File) {
        if (value.name) lines.push(`${name}: ${value.name}`);
        return;
      }
      if (!String(value).trim()) return;
      lines.push(`${name}: ${value}`);
    });

    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      `Quotation request from ${data.get("fullName")}`,
    )}&body=${encodeURIComponent(lines.join("\n"))}`;

    setSent(true);
    form.reset();
    setTimeout(() => setSent(false), 5000);
  };

  return (
    <section className="relative overflow-hidden bg-slate-50 py-16 sm:py-24">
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
              Contact us
              <span className="h-0.5 w-8 rounded-full bg-red-400" />
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
              We love to hear from you, say hi &amp; get in touch
            </h2>
            <p className="mt-3 text-sm text-slate-500">
              We&apos;d love to hear from you. Get in touch with our team for
              expert advice, project support, customised solutions, or any
              questions about our services and products.
            </p>
          </div>
        </div>

        {/* Info cards */}
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {INFO.map(({ icon: Icon, label, value, href }) => (
            <a
              key={label}
              href={href}
              target={label === "Location" ? "_blank" : undefined}
              rel={label === "Location" ? "noreferrer" : undefined}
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
            title="Our location"
            src={MAP_SRC}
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
              Leave a message
              <span className="mt-2 block h-1 w-12 rounded-full bg-red-500" />
            </h2>
            <p className="mt-4 text-sm text-slate-600">
              Leave us a message and our team will get back to you promptly.
              We&apos;re here to answer your questions, discuss your project,
              and provide expert guidance.
            </p>
          </div>

          <Section step={1} title="Contact information">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" required>
                <input
                  name="fullName"
                  required
                  placeholder="Your full name"
                  className={field}
                />
              </Field>
              <Field label="Company name">
                <input
                  name="companyName"
                  placeholder="Your company"
                  className={field}
                />
              </Field>
              <Field label="Mobile number" required>
                <input
                  name="mobile"
                  type="tel"
                  inputMode="tel"
                  required
                  pattern="[+0-9\s\-]{9,15}"
                  title="Enter a valid mobile number, for example +971 50 000 0000"
                  placeholder="+971 50 000 0000"
                  className={field}
                />
              </Field>
              <Field label="Email address" required>
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  className={field}
                />
              </Field>
              <div className="sm:col-span-2">
                <Select
                  name="location"
                  label="Project location"
                  placeholder="Select project location"
                  options={EMIRATES}
                  required
                />
              </div>
            </div>
          </Section>

          <Section step={2} title="Project information">
            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                name="projectType"
                label="Project type"
                placeholder="Select project type"
                options={PROJECT_TYPES}
                required
              />
              <Select
                name="operableWallSystem"
                label="Operable wall system"
                placeholder="Select system"
                options={SYSTEMS}
              />
            </div>
          </Section>

          <Section step={3} title="Opening dimensions">
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Opening width (m)">
                <input
                  name="width"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  className={field}
                />
              </Field>
              <Field label="Opening height (m)">
                <input
                  name="height"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  className={field}
                />
              </Field>
              <Field label="Estimated area (m²)">
                <input
                  name="area"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  className={field}
                />
              </Field>
            </div>
          </Section>

          <Section step={4} title="Project timeline">
            <Select
              name="timeline"
              label="When do you need it?"
              placeholder="Select timeline"
              options={TIMELINES}
            />
          </Section>

          <Section step={5} title="Upload drawings & photos">
            <div className="grid gap-6 sm:grid-cols-2">
              <FileUpload
                name="floorPlan"
                label="Floor plan / PDF / CAD"
                accept=".pdf,.dwg,.dxf,image/*"
              />
              <FileUpload
                name="sitePhotos"
                label="Site photos"
                accept="image/*"
                multiple
              />
              <div className="sm:col-span-2">
                <Field label="Additional project details">
                  <textarea
                    name="details"
                    rows={5}
                    placeholder="Tell us more about your project"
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
              className="group inline-flex h-14 items-center gap-4 rounded-full bg-[#1a2d5e] pl-8 pr-2 text-sm font-semibold text-white shadow-lg shadow-blue-900/20 outline-none transition hover:bg-[#0a35a8] focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
            >
              Get my free quotation
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-red-500 text-white transition-all duration-300 group-hover:rotate-45 group-hover:bg-red-600 motion-reduce:transition-none">
                <FiArrowUpRight size={18} />
              </span>
            </button>

            <p
              role="status"
              className={`flex items-center gap-2 text-sm font-medium text-emerald-600 transition-opacity ${
                sent ? "opacity-100" : "opacity-0"
              }`}
            >
              <FiCheckCircle size={16} />
              Your mail app is opening with the message ready to send.
            </p>
          </div>
        </form>
      </div>
    </section>
  );
};

export default Contact;
