"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { SERVICES } from "@/data/services";
import { useLocale } from "@/components/LocaleContext";

export function ServicesShowcase() {
  const { locale } = useLocale();

  return (
    <section id="services" className="py-16 md:py-20 bg-white border-y border-card-border">
      <div className="section-container space-y-10">
        <div className="max-w-2xl space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-teal">
            {locale === "en" ? "Our Services" : "আমাদের সেবাসমূহ"}
          </span>
          <h2 className="heading-lg font-bold text-navy">
            {locale === "en"
              ? "From the first idea to the final celebration"
              : "প্রথম ভাবনা থেকে শেষ উদযাপন পর্যন্ত"}
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((service) => (
            <Link
              key={service.slug}
              href={`/services/${service.slug}`}
              className="group flex flex-col overflow-hidden rounded-xl border border-card-border bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className={`h-28 bg-gradient-to-br ${service.gradient} p-4 flex items-end`}>
                <CheckCircle2 className="h-6 w-6 text-gold" />
              </div>
              <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-navy group-hover:text-teal transition-colors">
                    {service.shortTitle[locale]}
                  </h3>
                  <p className="text-xs text-navy/70">{service.hook[locale]}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal">
                  {locale === "en" ? "See details" : "বিস্তারিত দেখুন"}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
