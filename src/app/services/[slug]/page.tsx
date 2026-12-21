"use client";

import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronDown, MessageCircle } from "lucide-react";
import { SERVICES, SITE_BRAND, UI_COPY } from "@/data/site";
import { useLocale } from "@/components/LocaleContext";
import { useEnquiry } from "@/components/EnquiryContext";

export default function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = React.use(params);
  const { locale } = useLocale();
  const { openEnquiry } = useEnquiry();

  const service = SERVICES.find((s) => s.slug === slug);
  if (!service) {
    notFound();
  }

  const related = SERVICES.filter((s) => s.slug !== slug).slice(0, 3);

  return (
    <div className="bg-ivory">
      {/* Service Hero */}
      <section className={`bg-gradient-to-br ${service.gradient} text-white py-14 md:py-20`}>
        <div className="section-container space-y-5 max-w-4xl">
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-gold hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {locale === "en" ? "All Services" : "সকল সেবা"}
          </Link>
          <h1 className="heading-lg font-bold text-white">{service.title[locale]}</h1>
          <p className="text-base md:text-lg text-white/85 max-w-2xl">
            {service.tagline[locale]}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => openEnquiry({ eventType: service.shortTitle.en })}
              className="btn-gold text-sm px-6 py-3"
            >
              {UI_COPY.ctaGetFreeQuote[locale]}
            </button>
            <a
              href={SITE_BRAND.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline-light text-sm px-6 py-3"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
          </div>
          <p className="text-xs text-white/70 pt-1">
            {locale === "en"
              ? "Banani, Dhaka · Free itemised BDT quotation · Dedicated coordinator"
              : "বনানী, ঢাকা · বিনামূল্যে বিস্তারিত BDT কোটেশন · দক্ষ সমন্বয়"}
          </p>
        </div>
      </section>

      <div className="section-container py-14 space-y-14 max-w-4xl">
        {/* Description & Deliverables */}
        <div className="rounded-2xl border border-card-border bg-white p-6 md:p-8 space-y-6 shadow-xs">
          <p className="text-base text-navy/85 leading-relaxed">
            {service.description[locale]}
          </p>
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-navy">
              {locale === "en" ? "What is included" : "এই সেবায় যা থাকছে"}
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {service.deliverables.map((item) => (
                <li key={item.en} className="flex items-start gap-2.5 text-sm text-navy/85">
                  <CheckCircle2 className="h-4 w-4 text-teal shrink-0 mt-1" />
                  <span>{item[locale]}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Service FAQs */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-navy">
            {locale === "en" ? "Questions & Answers" : "প্রশ্ন ও উত্তর"}
          </h2>
          <div className="space-y-3">
            {service.faqs.map((faq) => (
              <details
                key={faq.q.en}
                className="group rounded-xl border border-card-border bg-white p-5 open:shadow-xs"
              >
                <summary className="flex items-center justify-between gap-3 cursor-pointer list-none font-semibold text-sm text-navy">
                  <span>{faq.q[locale]}</span>
                  <ChevronDown className="h-4 w-4 text-navy/50 transition-transform group-open:rotate-180 shrink-0" />
                </summary>
                <p className="mt-3 text-sm text-navy/75 leading-relaxed border-t border-card-border pt-3">
                  {faq.a[locale]}
                </p>
              </details>
            ))}
          </div>
        </div>

        {/* Cross-sell */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-navy">
            {locale === "en" ? "More ways to celebrate" : "অন্যান্য সেবাসমূহ"}
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/services/${item.slug}`}
                className="group rounded-xl border border-card-border bg-white p-4 space-y-2 hover:border-teal transition-colors"
              >
                <h3 className="text-sm font-bold text-navy group-hover:text-teal">
                  {item.shortTitle[locale]}
                </h3>
                <p className="text-xs text-navy/70">{item.hook[locale]}</p>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal">
                  {locale === "en" ? "View" : "দেখুন"}
                  <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
