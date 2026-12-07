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

const PHONES = [
  { label: "+971 2 517 5127", href: "tel:+97125175127" },
  { label: "+971 52 2622 933", href: "tel:+971522622933" },
];

const EMAIL = "info@atis-azoz.com";

const ADDRESS =
  "M-02 - Building #19 - opp. Khalifa Bin Shakhbout Street, Seashell Building - Al Khalidiyah - W9 - Abu Dhabi";

const MAP_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  ADDRESS,
)}`;

const socials = [
  {
    label: "Instagram",
    href: "#",
    Icon: FaInstagram,
    hover: "hover:bg-[#e1306c] hover:border-[#e1306c]",
  },
  {
    label: "Pinterest",
    href: "#",
    Icon: FaPinterest,
    hover: "hover:bg-[#e1306c] hover:border-[#e1306c]",
  },
  {
    label: "LinkedIn",
    href: "#",
    Icon: FaLinkedinIn,
    hover: "hover:bg-[#0a66c2] hover:border-[#0a66c2]",
  },
  {
    label: "YouTube",
    href: "#",
    Icon: FaYoutube,
    hover: "hover:bg-[#ff0000] hover:border-[#ff0000]",
  },
  {
    label: "Facebook",
    href: "#",
    Icon: FaFacebookF,
    hover: "hover:bg-[#1877f2] hover:border-[#1877f2]",
  },
];

const linkClass = "transition-colors hover:text-red-400";

const TopBar = () => {
  return (
    <div className="hidden w-full bg-linear-to-r from-[#0b3a8c] via-[#0a1f52] to-[#050d29] text-white sm:block">
      <div className="mx-auto flex max-w-screen-3xl items-center justify-between gap-4 px-4 py-3 text-xs font-medium sm:px-6 sm:text-sm lg:px-10 2xl:px-25">
        {/* Contact info */}
        <div className="flex min-w-0 flex-wrap items-center gap-x-8 gap-y-2">
          <div className="flex items-center gap-2">
            <FaPhoneAlt className="text-red-400" size={14} aria-hidden />
            {PHONES.map((phone, i) => (
              <span key={phone.href} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden>|</span>}
                {/* dir="ltr" keeps the number in order in Arabic */}
                <a href={phone.href} dir="ltr" className={linkClass}>
                  {phone.label}
                </a>
              </span>
            ))}
          </div>

          <Link
            href={`mailto:${EMAIL}`}
            className={`flex items-center gap-2 ${linkClass}`}
          >
            <FaEnvelope className="text-red-400" size={14} aria-hidden />
            <span>{EMAIL}</span>
          </Link>

          <Link
            href={MAP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`hidden items-center gap-2 xl:flex ${linkClass}`}
          >
            <FaMapMarkerAlt
              className="shrink-0 text-red-400"
              size={14}
              aria-hidden
            />
            <bdi>{ADDRESS}</bdi>
          </Link>
        </div>

        {/* Social links + language */}
        <div className="flex shrink-0 items-center gap-2.5">
          {socials.map(({ label, href, Icon, hover }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className={`flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-white/5 text-white/90 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:text-white hover:shadow-lg ${hover}`}
            >
              <Icon size={13} aria-hidden />
            </a>
          ))}
          <span aria-hidden className="h-5 w-px bg-white/30" />
          <LanguageToggle />
        </div>
      </div>
    </div>
  );
};

export default TopBar;
