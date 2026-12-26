"use client";

import React, { useState } from "react";
import { FITOSAUNA_CERTS } from "./data";
import { CertMark } from "./FitosaunaIcons";

export function CertificatesSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section
      id="certifications"
      data-header="dark"
      className="bg-[#FCF6EC] text-[#27221A] pt-24 pb-16 px-6"
    >
      {/* Top Heading + Description */}
      <div className="mb-12">
        <h2 className="fito-h2 text-[#27221A] mb-5">Created for long-term use</h2>
        <p className="fito-p-sm text-[#27221A]/85 max-w-[330px] leading-[1.4]">
          Fitosauna is suitable for regular use and meets all required safety and
          quality standards. Made from thermo aspen wood in Latvia, it provides
          healing and recovery benefits.
        </p>
      </div>

      {/* 3-Column Hairline-Bordered Track with Radial Scale Reveal */}
      <div className="grid grid-cols-1 md:grid-cols-3 border-t border-b border-[#27221A]/20">
        {FITOSAUNA_CERTS.map((cert, idx) => {
          const isOpen = openIndex === idx;
          return (
            <button
              key={cert.number}
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className={`fito-cert-card group relative text-left flex flex-col justify-between p-6 cursor-pointer border-b md:border-b-0 border-[#27221A]/20 last:border-b-0 ${
                idx > 0 ? "md:border-l md:border-[#27221A]/20" : ""
              } ${isOpen ? "is-open" : ""}`}
            >
              <span className="fito-h6 text-[#27221A]/80 relative z-10">
                {cert.number}
              </span>

              <div className="fito-cert-card__logo flex-1 flex items-center justify-center py-8">
                <CertMark id={cert.id} />
              </div>

              <span className="fito-h6 text-[#27221A]/35 relative z-10 text-right">
                HOVER OR TAP
              </span>

              {/* Signature Center-Out #F3EDE2 Reveal Veil */}
              <div className="fito-cert-card__veil">
                <p className="fito-p-sm text-[#27221A] max-w-[310px] leading-[1.45]">
                  {cert.hoverCopy}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
