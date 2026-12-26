"use client";

import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  MessageCircle,
} from "lucide-react";
import { SERVICES, SITE_BRAND, UI_COPY } from "@/data/site";
import { useLocale } from "@/components/LocaleContext";
import { useEnquiry } from "@/components/EnquiryContext";

const SERVICE_IMAGES: Record<string, string> = {
  "event-planning": "/ontor-events/house-party.jpg",
  "wedding-event-management": "/ontor-events/hero-dhaka-wedding.jpg",
  "corporate-events": "/ontor-events/corporate-summit.jpg",
  "conferences-exhibitions": "/ontor-events/stage-lighting.jpg",
  "birthday-parties": "/ontor-events/birthday-party.jpg",
  "event-decoration": "/ontor-events/holud-celebration.jpg",
  catering: "/ontor-events/catering-feast.jpg",
  "destination-events": "/ontor-events/coxs-bazar-wedding.jpg",
};

export default function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = React.use(params);
  const { locale } = useLocale();
  const { openEnquiry } = useEnquiry();
  const isEn = locale === "en";

  const serviceIndex = SERVICES.findIndex((s) => s.slug === slug);
  if (serviceIndex === -1) {
    notFound();
  }

  const service = SERVICES[serviceIndex];
  const heroPhoto =
    SERVICE_IMAGES[service.slug] ?? "/ontor-events/hero-dhaka-wedding.jpg";
  const related = SERVICES.filter((s) => s.slug !== slug).slice(0, 3);

  return (
    <div className="bg-[#FCF6EC] text-[#27221A]">
      {/* Architectural Photographic Service Hero */}
      <section className="relative overflow-hidden bg-[#27221A] text-[#FCF6EC] border-b border-[#FCF6EC]/15">
        <img
          src={heroPhoto}
          alt={service.title[locale]}
          className="absolute inset-0 h-full w-full object-cover opacity-35 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#27221A] via-[#27221A]/65 to-[#27221A]/45 pointer-events-none" />

        <div className="relative z-10 section-container py-16 md:py-24 space-y-6 max-w-5xl">
          <Link
            href="/services"
            className="inline-flex items-center gap-2 ontor-h6 text-[#D2942D] hover:text-[#FCF6EC] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {isEn ? "ALL SERVICES" : "সকল সেবা"}
          </Link>

          <div className="space-y-3">
            <span className="inline-block border border-[#FCF6EC]/35 px-2 py-0.5 ontor-h6 text-[#FCF6EC]/85">
              {String(serviceIndex + 1).padStart(2, "0")} /{" "}
              {String(SERVICES.length).padStart(2, "0")}
            </span>
            <h1 className="ontor-h1 text-[#FCF6EC]">{service.title[locale]}</h1>
            <p className="ontor-p text-[#FCF6EC]/85 max-w-2xl">
              {service.tagline[locale]}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => openEnquiry({ eventType: service.shortTitle.en })}
              className="ontor-circle-btn ontor-circle-btn--light"
            >
              <span className="ontor-circle-btn__box">
                {UI_COPY.ctaGetFreeQuote[locale]}
              </span>
              <span className="ontor-circle-btn__circle">
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </button>
            <a
              href={SITE_BRAND.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline-light py-3 px-5"
            >
              <MessageCircle className="h-4 w-4" />
              WHATSAPP
            </a>
          </div>

          <p className="ontor-h6 text-[#FCF6EC]/65 pt-2">
            {isEn
              ? "BANANI, DHAKA · FREE ITEMISED BDT QUOTATION · DEDICATED COORDINATOR"
              : "বনানী, ঢাকা · বিনামূল্যে বিস্তারিত BDT কোটেশন · দক্ষ সমন্বয়"}
          </p>
        </div>
      </section>

      <div className="section-container py-16 space-y-16 max-w-5xl">
        {/* Description & Deliverables Split */}
        <div className="grid lg:grid-cols-12 border border-[#27221A]/20 bg-[#F3EDE2]">
          <div className="lg:col-span-5 p-6 md:p-8 border-b lg:border-b-0 lg:border-r border-[#27221A]/20 space-y-4">
            <span className="ontor-eyebrow text-[#D2942D] block">
              {isEn ? "SCOPE & APPROACH" : "সেবার বিবরণ"}
            </span>
            <p className="ontor-p text-[#27221A]/85 leading-relaxed">
              {service.description[locale]}
            </p>
          </div>

          <div className="lg:col-span-7 p-6 md:p-8 bg-[#FCF6EC] space-y-5">
            <h2 className="ontor-h4 text-[#27221A]">
              {isEn ? "What is included" : "এই সেবায় যা থাকছে"}
            </h2>
            <ul className="grid gap-3.5 sm:grid-cols-2">
              {service.deliverables.map((item) => (
                <li
                  key={item.en}
                  className="flex items-start gap-2.5 text-sm text-[#27221A]/85 border-t border-[#27221A]/15 pt-3"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#D2942D] shrink-0 mt-0.5" />
                  <span>{item[locale]}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Service FAQs */}
        <div className="space-y-6">
          <div className="w-[180px] border-t border-[#27221A] pt-2">
            <span className="ontor-eyebrow text-[#27221A]">
              {isEn ? "QUESTIONS & ANSWERS" : "প্রশ্ন ও উত্তর"}
            </span>
          </div>
          <div className="border-t border-[#27221A]/20">
            {service.faqs.map((faq, idx) => (
              <details
                key={faq.q.en}
                className="group border-b border-[#27221A]/20 py-5"
              >
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none">
                  <div className="flex items-center gap-4">
                    <span className="ontor-h6 text-[#D2942D]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="font-semibold text-sm md:text-base text-[#27221A]">
                      {faq.q[locale]}
                    </span>
                  </div>
                  <ChevronDown className="h-4 w-4 text-[#27221A]/60 transition-transform group-open:rotate-180 shrink-0" />
                </summary>
                <p className="mt-4 pl-8 text-sm text-[#27221A]/75 leading-relaxed">
                  {faq.a[locale]}
                </p>
              </details>
            ))}
          </div>
        </div>

        {/* Related Services */}
        <div className="space-y-6">
          <h2 className="ontor-h3 text-[#27221A]">
            {isEn ? "More ways to celebrate" : "অন্যান্য সেবাসমূহ"}
          </h2>
          <div className="grid sm:grid-cols-3 border-t border-l border-[#27221A]/20">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/services/${item.slug}`}
                className="group border-r border-b border-[#27221A]/20 bg-[#FCF6EC] p-6 space-y-3 hover:bg-[#F3EDE2] transition-colors flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <h3 className="ontor-h4 text-[#27221A] group-hover:text-[#B37D23] transition-colors">
                    {item.shortTitle[locale]}
                  </h3>
                  <p className="ontor-p-sm text-[#27221A]/70">
                    {item.hook[locale]}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 ontor-h6 text-[#27221A] pt-3">
                  {isEn ? "VIEW SERVICE" : "দেখুন"}
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
