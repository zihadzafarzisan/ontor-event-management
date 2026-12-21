"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  ChevronDown,
  Globe,
  Mail,
  MapPin,
  Menu,
  Phone,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { OCCASIONS, SERVICES, SITE_BRAND, UI_COPY } from "@/data/site";
import { useLocale } from "@/components/LocaleContext";
import { useEnquiry } from "@/components/EnquiryContext";

export function SiteHeader() {
  const { locale, toggleLocale } = useLocale();
  const { openEnquiry } = useEnquiry();
  const [mobileOpen, setMobileOpen] = useState(false);

  const vendorLabel = locale === "en" ? "Become a Vendor" : "ভেন্ডর হন";

  return (
    <header className="sticky top-0 z-40 shadow-sm">
      {/* Top Utility Bar */}
      <div className="bg-navy text-white/90 text-xs">
        <div className="section-container flex flex-wrap items-center justify-between gap-2 py-2">
          <div className="font-medium tracking-wide text-gold">
            {SITE_BRAND.legalName}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <a
              href={SITE_BRAND.phoneHref}
              className="inline-flex items-center gap-1 hover:text-gold transition-colors"
            >
              <Phone className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{SITE_BRAND.phone}</span>
            </a>
            <a
              href={`mailto:${SITE_BRAND.email}`}
              className="hidden md:inline-flex items-center gap-1 hover:text-gold transition-colors"
            >
              <Mail className="h-3.5 w-3.5" />
              {SITE_BRAND.email}
            </a>
            <Link
              href="/vendors/apply"
              className="hidden sm:inline-flex items-center gap-1 hover:text-gold transition-colors"
            >
              <Briefcase className="h-3.5 w-3.5" />
              {vendorLabel}
            </Link>
            <Link
              href="/my"
              className="inline-flex items-center gap-1 hover:text-gold transition-colors"
            >
              <User className="h-3.5 w-3.5" />
              {UI_COPY.nav.myEvents[locale]}
            </Link>
            <span className="hidden xl:inline-flex items-center gap-1 text-white/70">
              <MapPin className="h-3.5 w-3.5" />
              Dhaka, Bangladesh
            </span>
            <button
              type="button"
              onClick={toggleLocale}
              className="inline-flex items-center gap-1 rounded border border-white/25 px-2 py-0.5 text-[11px] font-medium hover:border-gold hover:text-gold transition-colors cursor-pointer"
              aria-label="Toggle language"
            >
              <Globe className="h-3 w-3" />
              {locale === "en" ? "বাংলা" : "English"}
            </button>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="bg-white border-b border-card-border">
        <div className="section-container flex items-center justify-between gap-4 py-3">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy text-gold ring-2 ring-gold/40">
              <Sparkles className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <div className="text-base font-bold tracking-tight text-navy">
                {SITE_BRAND.shortName}
              </div>
              <div className="text-[11px] text-teal font-medium uppercase tracking-wider">
                Management
              </div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-5 text-sm font-medium text-navy"
          >
            <Link href="/" className="hover:text-teal transition-colors">
              {UI_COPY.nav.home[locale]}
            </Link>

            <div className="group relative">
              <button
                type="button"
                className="inline-flex items-center gap-1 hover:text-teal transition-colors py-2 cursor-pointer"
              >
                {UI_COPY.nav.events[locale]}
                <ChevronDown className="h-4 w-4 opacity-70" />
              </button>
              <div className="invisible absolute left-0 top-full w-64 rounded-xl border border-card-border bg-white p-2 shadow-xl opacity-0 transition-all group-hover:visible group-hover:opacity-100">
                <div className="grid gap-0.5 max-h-80 overflow-y-auto">
                  {OCCASIONS.slice(0, 10).map((item) => (
                    <a
                      key={item.id}
                      href="/#planner"
                      className="rounded-lg px-3 py-2 text-xs font-medium text-navy hover:bg-ivory hover:text-teal transition-colors"
                    >
                      {item.title[locale]}
                    </a>
                  ))}
                  <a
                    href="/#events"
                    className="mt-1 border-t border-card-border px-3 py-2 text-xs font-semibold text-teal hover:bg-ivory rounded-lg"
                  >
                    {locale === "en" ? "View all 18 occasions →" : "সব ১৮টি ইভেন্ট দেখুন →"}
                  </a>
                </div>
              </div>
            </div>

            <a href="/#planner" className="hover:text-teal transition-colors">
              {UI_COPY.nav.planner[locale]}
            </a>

            <div className="group relative">
              <Link
                href="/services"
                className="inline-flex items-center gap-1 hover:text-teal transition-colors py-2"
              >
                {UI_COPY.nav.services[locale]}
                <ChevronDown className="h-4 w-4 opacity-70" />
              </Link>
              <div className="invisible absolute left-0 top-full w-64 rounded-xl border border-card-border bg-white p-2 shadow-xl opacity-0 transition-all group-hover:visible group-hover:opacity-100">
                <Link
                  href="/services"
                  className="block rounded-lg px-3 py-2 text-xs font-semibold text-teal hover:bg-ivory"
                >
                  {locale === "en" ? "All Services Overview" : "সকল সেবার তালিকা"}
                </Link>
                {SERVICES.map((service) => (
                  <Link
                    key={service.slug}
                    href={`/services/${service.slug}`}
                    className="block rounded-lg px-3 py-2 text-xs font-medium text-navy hover:bg-ivory hover:text-teal transition-colors"
                  >
                    {service.shortTitle[locale]}
                  </Link>
                ))}
                <div className="mt-1 border-t border-card-border pt-1">
                  <Link
                    href="/vendors/apply"
                    className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-gold-dark hover:bg-ivory hover:text-navy transition-colors"
                  >
                    <Briefcase className="h-3.5 w-3.5" />
                    {vendorLabel}
                  </Link>
                </div>
              </div>
            </div>

            <a href="/#gallery" className="hover:text-teal transition-colors">
              {UI_COPY.nav.gallery[locale]}
            </a>
            <Link href="/faq" className="hover:text-teal transition-colors">
              {UI_COPY.nav.faq[locale]}
            </Link>
            <Link href="/vendors/apply" className="hover:text-teal transition-colors">
              {vendorLabel}
            </Link>
            <a href="/#contact" className="hover:text-teal transition-colors">
              {UI_COPY.nav.contact[locale]}
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openEnquiry()}
              className="btn-gold text-sm hidden sm:inline-flex"
            >
              {UI_COPY.ctaStartPlanning[locale]}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center rounded-md border border-card-border p-2 text-navy hover:bg-ivory cursor-pointer"
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-card-border bg-white">
            <div className="section-container flex flex-col gap-1 py-4 text-sm font-medium text-navy">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 hover:bg-ivory"
              >
                {UI_COPY.nav.home[locale]}
              </Link>
              <a
                href="/#events"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 hover:bg-ivory"
              >
                {UI_COPY.nav.events[locale]}
              </a>
              <a
                href="/#planner"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 hover:bg-ivory"
              >
                {UI_COPY.nav.planner[locale]}
              </a>
              <Link
                href="/services"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 hover:bg-ivory"
              >
                {UI_COPY.nav.services[locale]}
              </Link>
              <a
                href="/#gallery"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 hover:bg-ivory"
              >
                {UI_COPY.nav.gallery[locale]}
              </a>
              <Link
                href="/faq"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 hover:bg-ivory"
              >
                {UI_COPY.nav.faq[locale]}
              </Link>
              <Link
                href="/vendors/apply"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 hover:bg-ivory text-teal font-semibold"
              >
                {vendorLabel}
              </Link>
              <Link
                href="/my"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 hover:bg-ivory"
              >
                {UI_COPY.nav.myEvents[locale]}
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openEnquiry();
                }}
                className="btn-gold mt-2 w-full"
              >
                {UI_COPY.ctaStartPlanning[locale]}
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
