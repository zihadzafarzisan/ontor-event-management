"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { OCCASIONS, SERVICES, SITE_BRAND, UI_COPY } from "@/data/site";
import { useLocale } from "@/components/LocaleContext";
import { useEnquiry } from "@/components/EnquiryContext";

function OntorWordmark({ className = "h-[20px] w-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 132 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="ONTOR"
    >
      {/* Stylized O with subtle inner dot */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12.2 1.5C18.8 1.5 23.6 6.1 23.6 12C23.6 17.9 18.8 22.5 12.2 22.5C5.6 22.5 0.8 17.9 0.8 12C0.8 6.1 5.6 1.5 12.2 1.5ZM12.2 4C7.2 4 3.9 7.4 3.9 12C3.9 16.6 7.2 20 12.2 20C17.2 20 20.5 16.6 20.5 12C20.5 7.4 17.2 4 12.2 4Z"
        fill="currentColor"
      />
      <circle cx="8.8" cy="9.2" r="2.1" fill="currentColor" />
      {/* N */}
      <path
        d="M32 22V2H34.9L47 17.3V2H49.9V22H47.1L34.9 6.6V22H32Z"
        fill="currentColor"
      />
      {/* T */}
      <path
        d="M65.6 22V4.5H58.3V2H75.8V4.5H68.5V22H65.6Z"
        fill="currentColor"
      />
      {/* O */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M91.4 1.5C98 1.5 102.8 6.1 102.8 12C102.8 17.9 98 22.5 91.4 22.5C84.8 22.5 80 17.9 80 12C80 6.1 84.8 1.5 91.4 1.5ZM91.4 4C86.4 4 83.1 7.4 83.1 12C83.1 16.6 86.4 20 91.4 20C96.4 20 99.7 16.6 99.7 12C99.7 7.4 96.4 4 91.4 4Z"
        fill="currentColor"
      />
      {/* R */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M111.5 22V2H121.3C126.2 2 129.3 4.6 129.3 8.6C129.3 11.7 127.4 14 124.2 14.8L129.8 22H126.3L121.1 15.1H114.4V22H111.5ZM114.4 4.4V12.7H121C124.4 12.7 126.3 11.1 126.3 8.6C126.3 6 124.4 4.4 121 4.4H114.4Z"
        fill="currentColor"
      />
    </svg>
  );
}

function PlusCircleIcon({
  open = false,
  className = "h-3 w-3",
}: {
  open?: boolean;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
      <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1" />
      <path d="M5 8H11" stroke="currentColor" strokeWidth="1" />
      {!open && <path d="M8 5V11" stroke="currentColor" strokeWidth="1" />}
    </svg>
  );
}

function WhatsAppOutlineIcon({ className = "h-[18px] w-[18px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 3C7.03 3 3 6.94 3 11.8C3 13.48 3.49 15.05 4.33 16.38L3.25 20.75L7.82 19.62C9.09 20.25 10.51 20.6 12 20.6C16.97 20.6 21 16.66 21 11.8C21 6.94 16.97 3 12 3Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M9.3 8.8C9.05 8.25 8.8 8.25 8.5 8.25C8.25 8.25 7.9 8.35 7.6 8.68C7.3 9.02 6.65 9.6 6.65 10.85C6.65 12.1 7.55 13.3 7.7 13.5C7.85 13.7 9.48 16.25 12.1 17.25C14.2 18.05 14.65 17.9 15.12 17.85C15.6 17.8 16.65 17.22 16.85 16.62C17.05 16.02 17.05 15.52 16.98 15.4C16.9 15.28 16.72 15.2 16.45 15.06C16.18 14.92 14.85 14.28 14.6 14.18C14.35 14.08 14.18 14.04 14 14.32C13.82 14.6 13.3 15.2 13.15 15.38C13 15.55 12.84 15.58 12.56 15.44C12.28 15.3 11.4 15.02 10.35 14.1C9.54 13.38 9 12.5 8.84 12.22C8.68 11.95 8.82 11.8 8.96 11.66C9.1 11.53 9.26 11.32 9.4 11.15C9.54 10.98 9.58 10.85 9.68 10.67C9.78 10.48 9.73 10.32 9.66 10.18C9.58 10.04 9.45 9.15 9.3 8.8Z"
        fill="currentColor"
      />
    </svg>
  );
}

function ArrowUpRightIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 14 14" fill="none" className={className} aria-hidden="true">
      <path
        d="M3 11L11 3M11 3H5M11 3V9"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const { locale, toggleLocale } = useLocale();
  const { openEnquiry } = useEnquiry();

  const isHome = pathname === "/";
  const [theme, setTheme] = useState<"light" | "dark">(isHome ? "light" : "dark");
  const [isSticky, setIsSticky] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<"events" | "services" | null>(null);
  const headerRef = useRef<HTMLElement>(null);

  const probeContrast = useCallback(() => {
    const scrollY = window.scrollY;
    setIsSticky(scrollY > 18);

    if (!isHome) {
      setTheme("dark");
      return;
    }

    const probeY = 44;
    const sections = document.querySelectorAll<HTMLElement>("[data-header]");
    let matched: "light" | "dark" | null = null;

    sections.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top <= probeY && rect.bottom > probeY) {
        const val = el.getAttribute("data-header");
        if (val === "light" || val === "dark") {
          matched = val;
        }
      }
    });

    if (matched) {
      setTheme(matched);
    } else if (scrollY < 100) {
      setTheme("light");
    }
  }, [isHome]);

  useEffect(() => {
    setTheme(isHome ? "light" : "dark");
    setMenuOpen(false);
    setOpenDropdown(null);

    let rafId = 0;
    const scheduleProbe = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        probeContrast();
      });
    };

    probeContrast();
    const mountTimer = window.setTimeout(probeContrast, 120);

    window.addEventListener("scroll", scheduleProbe, { passive: true });
    window.addEventListener("resize", scheduleProbe, { passive: true });

    return () => {
      window.clearTimeout(mountTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleProbe);
      window.removeEventListener("resize", scheduleProbe);
    };
  }, [isHome, pathname, probeContrast]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenDropdown(null);
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  if (pathname?.startsWith("/fitosauna")) {
    return null;
  }

  const effectiveTheme: "light" | "dark" = isHome ? theme : "dark";
  const borderColor =
    effectiveTheme === "light"
      ? "rgba(252, 246, 236, 0.36)"
      : "rgba(39, 34, 26, 0.32)";

  const closeMenus = () => {
    setOpenDropdown(null);
    setMenuOpen(false);
  };

  const vendorLabel = locale === "en" ? "Become a Vendor" : "ভেন্ডর হন";
  const menuLabel = locale === "en" ? "MENU" : "মেনু";
  const closeLabel = locale === "en" ? "CLOSE" : "বন্ধ";
  const planLabel = locale === "en" ? "PLAN" : "প্ল্যান";

  return (
    <header
      ref={headerRef}
      className={`ontor-header ${isHome ? "fixed top-0 inset-x-0" : "sticky top-0"} ${
        effectiveTheme === "light" ? "is-light" : "is-dark"
      } ${isSticky || !isHome ? "is-sticky" : ""}`}
    >
      {/* Left Architectural Bordered Cell Cluster */}
      <div className="relative z-20 flex items-stretch">
        <div
          className="flex items-stretch h-10"
          style={{ border: `1px solid ${borderColor}` }}
        >
          {/* MENU / CLOSE Toggle */}
          <button
            type="button"
            onClick={() => {
              setMenuOpen((prev) => !prev);
              setOpenDropdown(null);
            }}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className={`ontor-curtain-cell ontor-h5 flex items-center gap-2 px-3.5 h-full cursor-pointer whitespace-nowrap ${
              menuOpen ? "is-active" : ""
            }`}
          >
            {menuOpen ? (
              <span className="inline-flex items-center gap-1.5">
                <span className="text-[13px] leading-none">×</span>
                <span>{closeLabel}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-2">
                <span className="flex flex-col gap-[3px] w-2.5">
                  <span className="block h-[1px] w-full bg-current" />
                  <span className="block h-[1px] w-2/3 bg-current" />
                </span>
                <span>{menuLabel}</span>
              </span>
            )}
          </button>

          {/* Expanding Horizontal Desktop Nav Cells */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-stretch transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{
              maxWidth: menuOpen ? "660px" : "0px",
              opacity: menuOpen ? 1 : 0,
              overflow: menuOpen ? "visible" : "hidden",
              pointerEvents: menuOpen ? "auto" : "none",
            }}
          >
            {/* HOME */}
            <div
              className="relative flex items-stretch"
              style={{ borderLeft: `1px solid ${borderColor}` }}
            >
              <Link
                href="/"
                onClick={closeMenus}
                className="ontor-curtain-cell ontor-h6 flex items-center px-2.5 h-full whitespace-nowrap"
              >
                {UI_COPY.nav.home[locale]}
              </Link>
            </div>

            {/* EVENTS (+) Dropdown */}
            <div
              className="relative flex items-stretch"
              style={{ borderLeft: `1px solid ${borderColor}` }}
            >
              <button
                type="button"
                onClick={() =>
                  setOpenDropdown((prev) => (prev === "events" ? null : "events"))
                }
                aria-expanded={openDropdown === "events"}
                className={`ontor-curtain-cell ontor-h6 flex items-center gap-1 px-2.5 h-full cursor-pointer whitespace-nowrap ${
                  openDropdown === "events" ? "is-active" : ""
                }`}
              >
                <span>{UI_COPY.nav.events[locale]}</span>
                <PlusCircleIcon open={openDropdown === "events"} className="h-3 w-3" />
              </button>

              {openDropdown === "events" && (
                <div
                  className="ontor-dropdown-enter absolute left-0 top-full mt-[1px] w-60 bg-[#FCF6EC] text-[#27221A] shadow-xl z-40 max-h-80 overflow-y-auto"
                  style={{ border: "1px solid rgba(39, 34, 26, 0.2)" }}
                >
                  <Link
                    href="/events"
                    onClick={closeMenus}
                    className="ontor-h6 block w-full text-left px-3.5 py-2.5 border-b border-[#27221A]/15 text-[#B37D23] hover:bg-[#F3EDE2] transition-colors"
                  >
                    {locale === "en" ? "All 18 Events Overview" : "সকল ১৮টি ইভেন্ট"}
                  </Link>
                  {OCCASIONS.slice(0, 10).map((item) => (
                    <Link
                      key={item.id}
                      href={`/events/${item.id}`}
                      onClick={closeMenus}
                      className="ontor-h6 block w-full text-left px-3.5 py-2.5 border-b border-[#27221A]/10 hover:bg-[#F3EDE2] transition-colors"
                    >
                      {item.title[locale]}
                    </Link>
                  ))}
                  <Link
                    href="/events"
                    onClick={closeMenus}
                    className="ontor-h6 block w-full text-left px-3.5 py-3 text-[#B37D23] hover:bg-[#F3EDE2] transition-colors"
                  >
                    {locale === "en" ? "View all 18 occasions ->" : "সব ১৮টি ইভেন্ট দেখুন ->"}
                  </Link>
                </div>
              )}
            </div>

            {/* PLANNER */}
            <div
              className="relative flex items-stretch"
              style={{ borderLeft: `1px solid ${borderColor}` }}
            >
              <Link
                href="/planner"
                onClick={closeMenus}
                className={`ontor-curtain-cell ontor-h6 flex items-center px-2.5 h-full whitespace-nowrap ${
                  pathname === "/planner" ? "is-active" : ""
                }`}
              >
                {locale === "en" ? "PLANNER" : "প্ল্যানার"}
              </Link>
            </div>

            {/* SERVICES (+) Dropdown */}
            <div
              className="relative flex items-stretch"
              style={{ borderLeft: `1px solid ${borderColor}` }}
            >
              <button
                type="button"
                onClick={() =>
                  setOpenDropdown((prev) => (prev === "services" ? null : "services"))
                }
                aria-expanded={openDropdown === "services"}
                className={`ontor-curtain-cell ontor-h6 flex items-center gap-1 px-2.5 h-full cursor-pointer whitespace-nowrap ${
                  openDropdown === "services" ? "is-active" : ""
                }`}
              >
                <span>{locale === "en" ? "SERVICES" : UI_COPY.nav.services.bn}</span>
                <PlusCircleIcon open={openDropdown === "services"} className="h-3 w-3" />
              </button>

              {openDropdown === "services" && (
                <div
                  className="ontor-dropdown-enter absolute left-0 top-full mt-[1px] w-60 bg-[#FCF6EC] text-[#27221A] shadow-xl z-40"
                  style={{ border: "1px solid rgba(39, 34, 26, 0.2)" }}
                >
                  <Link
                    href="/services"
                    onClick={closeMenus}
                    className="ontor-h6 block w-full text-left px-3.5 py-2.5 border-b border-[#27221A]/15 text-[#B37D23] hover:bg-[#F3EDE2] transition-colors"
                  >
                    {locale === "en" ? "All Services Overview" : "সকল সেবার তালিকা"}
                  </Link>
                  {SERVICES.map((service) => (
                    <Link
                      key={service.slug}
                      href={`/services/${service.slug}`}
                      onClick={closeMenus}
                      className="ontor-h6 block w-full text-left px-3.5 py-2.5 border-b border-[#27221A]/10 hover:bg-[#F3EDE2] transition-colors"
                    >
                      {service.shortTitle[locale]}
                    </Link>
                  ))}
                  <Link
                    href="/vendors/apply"
                    onClick={closeMenus}
                    className="ontor-h6 block w-full text-left px-3.5 py-3 bg-[#F3EDE2]/60 text-[#27221A] hover:bg-[#27221A] hover:text-[#FCF6EC] transition-colors"
                  >
                    {vendorLabel}
                  </Link>
                </div>
              )}
            </div>

            {/* GALLERY */}
            <div
              className="relative flex items-stretch"
              style={{ borderLeft: `1px solid ${borderColor}` }}
            >
              <Link
                href="/gallery"
                onClick={closeMenus}
                className={`ontor-curtain-cell ontor-h6 flex items-center px-2.5 h-full whitespace-nowrap ${
                  pathname === "/gallery" ? "is-active" : ""
                }`}
              >
                {UI_COPY.nav.gallery[locale]}
              </Link>
            </div>

            {/* FAQ */}
            <div
              className="relative flex items-stretch"
              style={{ borderLeft: `1px solid ${borderColor}` }}
            >
              <Link
                href="/faq"
                onClick={closeMenus}
                className="ontor-curtain-cell ontor-h6 flex items-center px-2.5 h-full whitespace-nowrap"
              >
                {UI_COPY.nav.faq[locale]}
              </Link>
            </div>

            {/* MY EVENTS */}
            <div
              className="relative flex items-stretch"
              style={{ borderLeft: `1px solid ${borderColor}` }}
            >
              <Link
                href="/my"
                onClick={closeMenus}
                className="ontor-curtain-cell ontor-h6 flex items-center px-2.5 h-full whitespace-nowrap"
              >
                {UI_COPY.nav.myEvents[locale]}
              </Link>
            </div>
          </nav>

          {/* Bilingual EN / বাংলা Toggle Cell */}
          <div
            className="relative flex items-stretch"
            style={{ borderLeft: `1px solid ${borderColor}` }}
          >
            <button
              type="button"
              onClick={toggleLocale}
              aria-label={locale === "en" ? "Switch to Bangla" : "Switch to English"}
              className="ontor-curtain-cell ontor-h5 flex items-center justify-center px-3 h-full min-w-[48px] cursor-pointer whitespace-nowrap"
            >
              {locale === "en" ? "বাংলা" : "EN"}
            </button>
          </div>
        </div>
      </div>

      {/* Center Architectural ONTOR Wordmark */}
      <Link
        href="/"
        onClick={closeMenus}
        aria-label="Ontor Event Management Home"
        className={`absolute left-1/2 -translate-x-1/2 transition-opacity duration-300 ${
          menuOpen
            ? "lg:opacity-0 lg:pointer-events-none 2xl:opacity-100 2xl:pointer-events-auto"
            : "opacity-100"
        }`}
      >
        <OntorWordmark className="h-[18px] sm:h-[21px] w-auto" />
      </Link>

      {/* Right Action Icons: Square WhatsApp + Circular Plan Trigger */}
      <div className="relative z-20 flex items-center gap-2">
        <a
          href={SITE_BRAND.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Contact Ontor via WhatsApp"
          className="ontor-curtain-cell flex h-10 w-10 items-center justify-center"
          style={{ border: `1px solid ${borderColor}` }}
        >
          <WhatsAppOutlineIcon className="h-[18px] w-[18px]" />
        </a>

        <button
          type="button"
          onClick={() => openEnquiry()}
          aria-label={UI_COPY.ctaStartPlanning[locale]}
          className="ontor-curtain-cell ontor-h5 flex h-10 w-10 sm:w-auto sm:px-4 items-center justify-center gap-1.5 rounded-full cursor-pointer whitespace-nowrap"
          style={{ border: `1px solid ${borderColor}` }}
        >
          <span className="hidden sm:inline">{planLabel}</span>
          <ArrowUpRightIcon className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Mobile Full-Screen Editorial Drawer */}
      {menuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-[88px] bottom-0 bg-[#FCF6EC] text-[#27221A] z-50 overflow-y-auto p-6 flex flex-col justify-between ontor-dropdown-enter">
          <div className="divide-y divide-[#27221A]/15 border-t border-b border-[#27221A]/15">
            <div className="py-4">
              <Link
                href="/"
                onClick={closeMenus}
                className="ontor-h3 block w-full text-left hover:opacity-65 transition-opacity"
              >
                {UI_COPY.nav.home[locale]}
              </Link>
            </div>

            <div className="py-4">
              <Link
                href="/events"
                onClick={closeMenus}
                className="ontor-h3 block w-full text-left hover:opacity-65 transition-opacity"
              >
                {UI_COPY.nav.events[locale]}
              </Link>
              <div className="mt-3 flex flex-wrap gap-2">
                {OCCASIONS.slice(0, 6).map((item) => (
                  <Link
                    key={item.id}
                    href={`/events/${item.id}`}
                    onClick={closeMenus}
                    className="ontor-h6 px-3 py-1.5 border border-[#27221A]/25 hover:bg-[#27221A] hover:text-[#FCF6EC] transition-colors"
                  >
                    {item.title[locale]}
                  </Link>
                ))}
              </div>
            </div>

            <div className="py-4">
              <Link
                href="/planner"
                onClick={closeMenus}
                className="ontor-h3 block w-full text-left hover:opacity-65 transition-opacity"
              >
                {UI_COPY.nav.planner[locale]}
              </Link>
            </div>

            <div className="py-4">
              <Link
                href="/services"
                onClick={closeMenus}
                className="ontor-h3 block w-full text-left hover:opacity-65 transition-opacity"
              >
                {UI_COPY.nav.services[locale]}
              </Link>
              <div className="mt-3 flex flex-wrap gap-2">
                {SERVICES.slice(0, 5).map((service) => (
                  <Link
                    key={service.slug}
                    href={`/services/${service.slug}`}
                    onClick={closeMenus}
                    className="ontor-h6 px-3 py-1.5 border border-[#27221A]/25 hover:bg-[#27221A] hover:text-[#FCF6EC] transition-colors"
                  >
                    {service.shortTitle[locale]}
                  </Link>
                ))}
                <Link
                  href="/vendors/apply"
                  onClick={closeMenus}
                  className="ontor-h6 px-3 py-1.5 border border-[#D2942D] text-[#B37D23] hover:bg-[#27221A] hover:text-[#FCF6EC] hover:border-[#27221A] transition-colors"
                >
                  {vendorLabel}
                </Link>
              </div>
            </div>

            <div className="py-4">
              <Link
                href="/gallery"
                onClick={closeMenus}
                className="ontor-h3 block w-full text-left hover:opacity-65 transition-opacity"
              >
                {UI_COPY.nav.gallery[locale]}
              </Link>
            </div>

            <div className="py-4 flex items-center justify-between gap-4">
              <Link
                href="/faq"
                onClick={closeMenus}
                className="ontor-h3 hover:opacity-65 transition-opacity"
              >
                {UI_COPY.nav.faq[locale]}
              </Link>
              <Link
                href="/my"
                onClick={closeMenus}
                className="ontor-h5 px-3.5 py-2 border border-[#27221A]/30 hover:bg-[#27221A] hover:text-[#FCF6EC] transition-colors"
              >
                {UI_COPY.nav.myEvents[locale]}
              </Link>
            </div>
          </div>

          <div className="pt-6 space-y-4">
            <button
              type="button"
              onClick={() => {
                closeMenus();
                openEnquiry();
              }}
              className="ontor-rect-btn ontor-rect-btn--solid-dark w-full"
            >
              <span>{UI_COPY.ctaStartPlanning[locale]}</span>
              <ArrowUpRightIcon className="h-3.5 w-3.5" />
            </button>

            <div className="flex items-center justify-between text-[#27221A]/70 ontor-h6">
              <span>{SITE_BRAND.address[locale]}</span>
              <a href={SITE_BRAND.phoneHref} className="hover:text-[#D2942D] transition-colors">
                {SITE_BRAND.phone}
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
