"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { FiArrowRight, FiChevronDown, FiMenu, FiX } from "react-icons/fi";
import Logo from "./Logo";
import ThemeBtnOne from "./ThemeBtn";
import LanguageToggle from "./LanguageToggle";
import { useSite } from "@/store/settingApi";
import { useGetServicesQuery } from "@/store/servicesApi";

type ServiceCard = { label: string; tag: string; href: string; image: string };

type NavItem = { label: string; href: string; children?: ServiceCard[] };

// shown only while the settings are loading or if the API is down
const FALLBACK: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Contact Us", href: "/contact" },
];

const useNavItems = (): NavItem[] => {
  const { site, tr, lang } = useSite();
  const { currentData: services } = useGetServicesQuery(lang);
  const cards: ServiceCard[] = (services ?? [])
    .filter((service) => service._id && service.slug)
    .map((service) => ({
      label: service.card.title,
      tag: service.card.tagline,
      href: `/services/${service.slug}/${service._id}`,
      image: service.cardImage?.[0]?.url ?? "",
    }));
  if (!site?.navLinks) return FALLBACK;
  return site.navLinks.map((l) => ({
    label: tr(l.label),
    href: l.href || "/",
    children: l.href === "/services" && cards.length ? cards : undefined,
  }));
};

const isActive = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname.startsWith(href);

const pill = "px-3 py-2 text-sm font-semibold transition-colors xl:px-4";
const activeText = "text-red-600";
const idleText = "text-slate-800 hover:text-[#1a2d5e]";

const ctaClass =
  " bg-slate-800 font-semibold text-nowrap text-white shadow-lg shadow-red-400/30 transition-all hover:-translate-y-0.5 hover:bg-red-500";

/* ---------- Shared cards ---------- */

const ImageCard = ({
  item,
  active,
  onClick,
  sizes,
}: {
  item: ServiceCard;
  active: boolean;
  onClick: () => void;
  sizes: string;
}) => {
  return (
    <Link
      href={item.href || "/services"}
      onClick={onClick}
      className={`group relative block aspect-4/3 overflow-hidden rounded-xl bg-linear-to-br from-slate-300 to-slate-200 ${
        active ? "ring-2 ring-red-600 ring-offset-2" : ""
      }`}
    >
      <Image
        src={item.image || "/img/services/s1.webp"}
        unoptimized={item.image?.startsWith("http")}
        alt={`${item.tag} ${item.label}`}
        fill
        sizes={sizes}
        className="object-cover transition-transform duration-500 group-hover:scale-110"
      />
      <div className="absolute inset-0 bg-linear-to-t from-slate-900/85 via-slate-900/15 to-transparent" />
      <span className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#1a2d5e] opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        <FiArrowRight size={14} />
      </span>
      <div className="absolute inset-x-0 bottom-0 p-3">
        <p className="text-[10px] font-extrabold uppercase tracking-wider text-red-400">
          {item.tag}
        </p>
        <p className="text-sm font-semibold leading-tight text-white">
          {item.label}
        </p>
      </div>
    </Link>
  );
};

const ViewAllCard = ({
  href,
  text,
  onClick,
}: {
  href: string;
  text?: string;
  onClick: () => void;
}) => (
  <Link
    href={href}
    onClick={onClick}
    className="group flex aspect-4/3 flex-col items-center justify-center gap-2 rounded-xl bg-[#1a2d5e] p-3 text-center text-sm font-semibold text-white transition-colors hover:bg-[#0a35a8]"
  >
    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 transition-transform group-hover:translate-x-1">
      <FiArrowRight size={18} />
    </span>
    {text}
  </Link>
);

/* ---------- Desktop mega menu ---------- */

const DesktopDropdown = ({
  item,
  pathname,
}: {
  item: NavItem;
  pathname: string;
}) => {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const { site, tr } = useSite();

  return (
    <div
      className="flex h-20 items-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={close}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={(e) => e.detail === 0 && setOpen((v) => !v)}
        className={`${pill} flex items-center gap-1 ${
          isActive(pathname, item.href) || open ? activeText : idleText
        }`}
      >
        {item.label}
        <FiChevronDown
          size={14}
          className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        />
      </button>

      <div
        className={`absolute left-1/2 top-full w-[min(60rem,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-2xl shadow-slate-900/10 transition-all duration-200 ${
          open
            ? "visible translate-y-0 opacity-100"
            : "invisible -translate-y-2 opacity-0"
        }`}
      >
        <div className="grid gap-6 p-5 lg:grid-cols-[200px_1fr] xl:grid-cols-[230px_1fr] xl:p-6">
          {/* Intro */}
          <div className="flex flex-col justify-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-red-500">
              {tr(site?.menuEyebrow)}
            </p>
            <h3 className="mt-2 text-xl font-bold leading-tight text-slate-900">
              {tr(site?.menuTitle)}
            </h3>
            <p className="mt-3 text-sm text-slate-500">{tr(site?.menuText)}</p>
            <Link
              href={site?.quoteUrl || "/contact"}
              onClick={close}
              className="mt-4 inline-flex w-fit items-center gap-2 text-sm font-semibold text-[#1a2d5e] hover:gap-3"
            >
              {tr(site?.menuCta)} <FiArrowRight size={15} />
            </Link>
          </div>

          {/* Image grid: 7 services + view-all = 8 cells (4 x 2) */}
          <div className="grid grid-cols-4 gap-2.5">
            {item.children?.map((child) => (
              <ImageCard
                key={child.href}
                item={child}
                active={pathname === child.href}
                onClick={close}
                sizes="180px"
              />
            ))}
            <ViewAllCard
              href={item.href}
              text={tr(site?.viewAllText)}
              onClick={close}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------- Mobile accordion ---------- */

const MobileAccordion = ({
  item,
  pathname,
  close,
}: {
  item: NavItem;
  pathname: string;
  close: () => void;
}) => {
  const { site, tr } = useSite();
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-base font-semibold hover:bg-slate-50 ${
          isActive(pathname, item.href) ? activeText : "text-slate-800"
        }`}
      >
        {item.label}
        <FiChevronDown
          size={18}
          className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        />
      </button>

      <div
        className={`grid transition-[grid-template-rows,visibility] duration-300 ${
          open ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="grid grid-cols-2 gap-2.5 px-1 pb-2 pt-2">
            {item.children?.map((child) => (
              <ImageCard
                key={child.href}
                item={child}
                active={pathname === child.href}
                onClick={close}
                sizes="(max-width: 384px) 45vw, 160px"
              />
            ))}
            <ViewAllCard
              href={item.href}
              text={tr(site?.viewAllText)}
              onClick={close}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------- Navbar ---------- */

const Navbar = () => {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const close = () => setMobileOpen(false);
  const { site, tr } = useSite();
  const items = useNavItems();
  const favicon = site?.favicon?.url;

  useEffect(() => {
    if (!favicon) return;
    document
      .querySelectorAll<HTMLLinkElement>("link[rel~='icon']")
      .forEach((l) => (l.href = favicon));
  }, [favicon]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the sidebar when the screen reaches desktop width (e.g. tablet rotation),
  // otherwise the page scroll stays locked. 80rem = Tailwind "xl"
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 80rem)");
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setMobileOpen(false);
    };
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={`sticky top-0 z-50 w-full bg-white/85 backdrop-blur-xl transition-shadow duration-300 ${
          scrolled ? "shadow-lg shadow-slate-900/5" : ""
        }`}
      >
        <div className="mx-auto flex h-20 max-w-screen-3xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-10 2xl:px-25">
          <Logo />

          <nav
            aria-label="Main navigation"
            className="hidden items-center xl:flex"
          >
            {items.map((item) =>
              item.children ? (
                <DesktopDropdown
                  key={item.label}
                  item={item}
                  pathname={pathname}
                />
              ) : (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current={
                    isActive(pathname, item.href) ? "page" : undefined
                  }
                  className={`${pill} ${isActive(pathname, item.href) ? activeText : idleText}`}
                >
                  {item.label}
                </Link>
              ),
            )}
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden xl:block">
              <ThemeBtnOne
                text={tr(site?.catalogueLabel)}
                url={site?.catalogueUrl || "#"}
                className={`${ctaClass} px-6 py-3`}
                icon={<FiArrowRight size={18} />}
              />
            </div>
            <div className="block sm:hidden">
              <LanguageToggle />
            </div>
            <button
              type="button"
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
              className="flex h-11 w-11 items-center justify-center rounded-full text-[#0a1f52] hover:bg-blue-50 xl:hidden"
            >
              <FiMenu size={24} />
            </button>
          </div>
        </div>
      </header>

      {/* Sibling of <header> on purpose: its backdrop-blur would break fixed positioning */}
      <div
        onClick={close}
        aria-hidden="true"
        className={`fixed inset-0 z-60 bg-slate-900/50 transition-opacity duration-300 xl:hidden ${
          mobileOpen ? "visible opacity-100" : "invisible opacity-0"
        }`}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        className={`fixed inset-y-0 right-0 z-70 flex w-[88%] max-w-sm flex-col bg-white shadow-2xl transition-[transform,visibility] duration-300 xl:hidden ${
          mobileOpen ? "visible translate-x-0" : "invisible translate-x-full"
        }`}
      >
        <div className="flex h-18 shrink-0 items-center justify-between border-b border-slate-100 px-4">
          <Logo />
          <button
            type="button"
            aria-label="Close menu"
            onClick={close}
            className="flex h-11 w-11 items-center justify-center rounded-full text-[#0a1f52] hover:bg-blue-50"
          >
            <FiX size={24} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto overscroll-contain px-4 py-4">
          {items.map((item) =>
            item.children ? (
              <MobileAccordion
                key={item.label}
                item={item}
                pathname={pathname}
                close={close}
              />
            ) : (
              <Link
                key={item.label}
                href={item.href}
                onClick={close}
                className={`block rounded-xl px-4 py-3 text-base font-semibold hover:bg-slate-50 ${
                  isActive(pathname, item.href) ? activeText : "text-slate-800"
                }`}
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="shrink-0 border-t border-slate-100 p-4">
          <ThemeBtnOne
            text={tr(site?.catalogueLabel)}
            url={site?.catalogueUrl || "#"}
            className={`${ctaClass} flex w-full items-center justify-center px-5 py-3`}
            icon={<FiArrowRight size={18} />}
          />
        </div>
      </aside>
    </>
  );
};

export default Navbar;
