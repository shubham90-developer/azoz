"use client";

import { mapHref, telHref, useSite } from "@/store/settingApi";
import {
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaFacebookF,
  FaLinkedinIn,
  FaYoutube,
  FaInstagram,
  FaPinterest,
} from "react-icons/fa";
import LanguageToggle from "./LanguageToggle";
import Link from "next/link";

const socials = [
  {
    label: "Instagram",
    key: "instagram" as const,
    Icon: FaInstagram,
    hover: "hover:bg-[#e1306c] hover:border-[#e1306c]",
  },
  {
    label: "Pinterest",
    key: "pinterest" as const,
    Icon: FaPinterest,
    hover: "hover:bg-[#e1306c] hover:border-[#e1306c]",
  },
  {
    label: "LinkedIn",
    key: "linkedin" as const,
    Icon: FaLinkedinIn,
    hover: "hover:bg-[#0a66c2] hover:border-[#0a66c2]",
  },
  {
    label: "YouTube",
    key: "youtube" as const,
    Icon: FaYoutube,
    hover: "hover:bg-[#ff0000] hover:border-[#ff0000]",
  },
  {
    label: "Facebook",
    key: "facebook" as const,
    Icon: FaFacebookF,
    hover: "hover:bg-[#1877f2] hover:border-[#1877f2]",
  },
];

const linkClass = "transition-colors hover:text-red-400";

const TopBar = () => {
  const { site, tr } = useSite();
  const phones = [site?.phone, site?.alternatePhone].filter(
    (p): p is string => !!p,
  );
  const email = site?.email;
  const address = tr(site?.address);

  return (
    <div className="hidden w-full bg-linear-to-r from-[#0b3a8c] via-[#0a1f52] to-[#050d29] text-white sm:block">
      <div className="mx-auto flex max-w-screen-3xl items-center justify-between gap-4 px-4 py-3 text-xs font-medium sm:px-6 sm:text-sm lg:px-10 2xl:px-25">
        {/* Contact info */}
        <div className="flex min-w-0 flex-wrap items-center gap-x-8 gap-y-2">
          <div className="flex items-center gap-2">
            <FaPhoneAlt className="text-red-400" size={14} aria-hidden />
            {phones.map((phone, i) => (
              <span key={i} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden>|</span>}
                {/* dir="ltr" keeps the number in order in Arabic */}
                <a href={telHref(phone)} dir="ltr" className={linkClass}>
                  {phone}
                </a>
              </span>
            ))}
          </div>

          <Link
            href={`mailto:${email ?? ""}`}
            className={`flex items-center gap-2 ${linkClass}`}
          >
            <FaEnvelope className="text-red-400" size={14} aria-hidden />
            <span>{email}</span>
          </Link>

          {/* <Link
            href={mapHref(site?.googleMapsUrl ?? "", address)}
            target="_blank"
            rel="noopener noreferrer"
            className={`hidden items-center gap-2 xl:flex ${linkClass}`}
          >
            <FaMapMarkerAlt
              className="shrink-0 text-red-400"
              size={14}
              aria-hidden
            />
            <bdi>{address}</bdi>
          </Link> */}
        </div>

        {/* Social links + language */}
        <div className="flex shrink-0 items-center gap-2.5">
          {socials.map(({ label, key, Icon, hover }) =>
            site?.socials?.[key] ? (
              <a
                key={label}
                href={site.socials[key]}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className={`flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-white/5 text-white/90 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:text-white hover:shadow-lg ${hover}`}
              >
                <Icon size={13} aria-hidden />
              </a>
            ) : null,
          )}
          <span aria-hidden className="h-5 w-px bg-white/30" />
          <LanguageToggle />
        </div>
      </div>
    </div>
  );
};

export default TopBar;
