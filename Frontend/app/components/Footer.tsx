import React from "react";
import Link from "next/link";

const BRAND = "Altharwaneya Interior Solutions";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Faq's", href: "/faq" },
  { label: "Gallery", href: "/gallery" },
  { label: "Clients", href: "/clients" },
  { label: "Careers", href: "/careers" },
];

const services = [
  { label: "Operable Wall Abu Dhabi", href: "/services" },
  { label: "Operable Wall Dubai", href: "/services" },
  { label: "Operable Wall Sharjah", href: "/services" },
  { label: "Operable Wall Ajman", href: "/services" },
  { label: "Operable Wall Ras Al Khaimah", href: "/services" },
  { label: "Operable Wall Fujairah", href: "/services" },
  { label: "Operable Wall AI Ain", href: "/services" },
];

const socials = [
  {
    label: "Facebook",
    href: "https://facebook.com/",
    path: "M14 8h2.5V5H14c-2.2 0-4 1.8-4 4v2H8v3h2v6h3v-6h2.5l.5-3H13V9c0-.6.4-1 1-1Z",
  },
  {
    label: "LinkedIn",
    href: "https://linkedin.com/",
    path: "M6.5 9h3v9h-3V9Zm1.5-4.5a1.75 1.75 0 1 1 0 3.5 1.75 1.75 0 0 1 0-3.5ZM11 9h2.9v1.3c.5-.9 1.6-1.5 3-1.5 2.9 0 3.6 1.9 3.6 4.4V18h-3v-4.3c0-1.1 0-2.2-1.4-2.2s-1.6 1-1.6 2.1V18h-3V9Z",
  },
  {
    label: "X",
    href: "https://x.com/",
    path: "M17.8 4h2.9l-6.3 7.2L21.8 20h-5.8l-4.5-5.9L6.3 20H3.4l6.7-7.7L2.9 4h5.9l4.1 5.4L17.8 4Zm-1 14.3h1.6L7.9 5.6H6.2l10.6 12.7Z",
  },
  {
    label: "Instagram",
    href: "https://instagram.com/",
    // Rounded square outline + lens ring + flash dot (24x24, filled via evenodd)
    path: "M7.5 3h9A4.5 4.5 0 0 1 21 7.5v9a4.5 4.5 0 0 1-4.5 4.5h-9A4.5 4.5 0 0 1 3 16.5v-9A4.5 4.5 0 0 1 7.5 3Zm0 1.8A2.7 2.7 0 0 0 4.8 7.5v9a2.7 2.7 0 0 0 2.7 2.7h9a2.7 2.7 0 0 0 2.7-2.7v-9a2.7 2.7 0 0 0-2.7-2.7h-9ZM12 7.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Zm0 1.8a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4Zm4.7-2.6a1.05 1.05 0 1 1 0 2.1 1.05 1.05 0 0 1 0-2.1Z",
  },
  {
    label: "Pinterest",
    href: "https://pinterest.com/",
    path: "M12 2a10 10 0 0 0-3.64 19.31c-.09-.79-.17-2 .03-2.86l1.2-5.08s-.3-.61-.3-1.51c0-1.41.82-2.47 1.84-2.47.87 0 1.29.65 1.29 1.43 0 .87-.55 2.18-.84 3.39-.24 1.01.51 1.84 1.5 1.84 1.8 0 3.19-1.9 3.19-4.64 0-2.43-1.75-4.12-4.24-4.12-2.89 0-4.58 2.16-4.58 4.4 0 .87.34 1.8.75 2.31a.3.3 0 0 1 .07.29l-.28 1.15c-.04.18-.15.22-.34.13-1.27-.59-2.06-2.44-2.06-3.93 0-3.2 2.32-6.13 6.7-6.13 3.52 0 6.25 2.51 6.25 5.85 0 3.49-2.2 6.3-5.25 6.3-1.03 0-1.99-.53-2.32-1.16l-.63 2.4c-.23.88-.85 1.98-1.26 2.65A10 10 0 1 0 12 2Z",
  },
  {
    label: "YouTube",
    href: "https://youtube.com/",
    path: "M21.6 7.2a2.5 2.5 0 0 0-1.76-1.77C18.3 5 12 5 12 5s-6.3 0-7.84.43A2.5 2.5 0 0 0 2.4 7.2C2 8.76 2 12 2 12s0 3.24.4 4.8a2.5 2.5 0 0 0 1.76 1.77C5.7 19 12 19 12 19s6.3 0 7.84-.43a2.5 2.5 0 0 0 1.76-1.77C22 15.24 22 12 22 12s0-3.24-.4-4.8ZM10 15V9l5.2 3L10 15Z",
  },
];

const ArrowRight = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-4 w-4"
    aria-hidden="true"
  >
    <path d="M5 12h14" />
    <path d="m13 6 6 6-6 6" />
  </svg>
);

const ContactIcon = ({ children }: { children: React.ReactNode }) => (
  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white">
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      {children}
    </svg>
  </span>
);

const FooterLink = ({ href, label }: { href: string; label: string }) => (
  <Link
    href={href}
    className="group inline-flex items-center gap-2 text-sm text-slate-300 transition-colors hover:text-white"
  >
    <span className="h-px w-0 bg-[#FFC20E] transition-all duration-300 group-hover:w-3" />
    {label}
  </Link>
);

const Footer = () => {
  return (
    <footer className="relative w-full  bg-slate-800 text-white">
      <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-10">
        {/* Top CTA */}
        <div className="flex flex-col gap-8 border-b border-white/10 py-14 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Altharwaneya Interior Solutions – AZOZ Operable Walls UAE
            </h2>
          </div>

          <div className="flex shrink-0 flex-col gap-4 sm:flex-row sm:items-center">
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-3 rounded-full border border-white/30 px-6 py-3 text-sm font-semibold transition-colors hover:bg-white hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Get a Free Quote
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Main grid */}
        <div className="grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1fr_1.2fr]">
          {/* Brand */}
          <div>
            <Link href="/" className="text-2xl font-bold tracking-tight">
              {BRAND}
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-300">
              Advanced operable walls, movable partitions and acoustic sliding
              folding wall solutions across the UAE &amp; GCC.
            </p>

            <div className="mt-6 flex items-center gap-3">
              {socials.map((s) => (
                <Link
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-[#ff1e0e] hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <path d={s.path} />
                  </svg>
                </Link>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <nav aria-label="Quick links">
            <h3 className="text-sm font-semibold text-white">Quick Links</h3>
            <ul className="mt-5 flex flex-col gap-3">
              {quickLinks.map((l) => (
                <li key={l.label}>
                  <FooterLink {...l} />
                </li>
              ))}
            </ul>
          </nav>

          {/* Services */}
          <nav aria-label="Services">
            <h3 className="text-sm font-semibold text-white">Services</h3>
            <ul className="mt-5 flex flex-col gap-3">
              {services.map((l) => (
                <li key={l.label}>
                  <FooterLink {...l} />
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold text-white">Contact</h3>
            <ul className="mt-5 flex flex-col gap-4 text-sm text-slate-300">
              <li>
                <Link
                  href="#"
                  className="flex items-center gap-3 transition-colors hover:text-white"
                >
                  <ContactIcon>
                    <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z" />
                    <circle cx="12" cy="10" r="2.5" />
                  </ContactIcon>
                  AlTharwaneya Interior Solutions - Azoz Operable Wall UAE
                  Address: M-02 - Building #19 - opp. Khalifa Bin Shakhbout
                  Street, Seashell Building- Al Khalidiyah - W9 - Abu Dhabi
                </Link>
              </li>
              <li>
                <Link
                  href="tel:+971 2 517 5127"
                  className="flex items-center gap-3 transition-colors hover:text-white"
                >
                  <ContactIcon>
                    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
                  </ContactIcon>
                  +971 2 517 5127
                </Link>
              </li>
              <li>
                <Link
                  href="mailto:info@atis-azoz.com"
                  className="flex items-center gap-3 transition-colors hover:text-white"
                >
                  <ContactIcon>
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="m3 7 9 6 9-6" />
                  </ContactIcon>
                  info@atis-azoz.com
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col gap-4 border-t border-white/10 py-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            ©2026 AlTharwaneya Interior Solutions - Azoz. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link
              href="/privacy-policy"
              className="transition-colors hover:text-white"
            >
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-white">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>

      {/* Oversized outlined wordmark */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none overflow-hidden pb-2 text-center"
      >
        <span className="block whitespace-nowrap text-[4vw] font-black uppercase leading-[0.8] text-transparent [-webkit-text-stroke:1.5px_rgba(255,255,255,0.12)]">
          {BRAND}
        </span>
      </div>
    </footer>
  );
};

export default Footer;
